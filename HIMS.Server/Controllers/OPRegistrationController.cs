using HIMS.Server.Data;
using HIMS.Server.Data.HelperClass;
using HIMS.Server.Models;
using HIMS.Server.Models.Requests;
using log4net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using System.Collections.Concurrent;

namespace HIMS.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OPRegistrationController : ControllerBase
{
    private static readonly ILog Log = LogManager.GetLogger(typeof(OPRegistrationController));
    private readonly VLSHMSContext context;
    private readonly IRepository repository;

    private const string GroupBloodGroup = "Blood Group";
    private const string GroupPayMode = "Paymode";
    private const string GroupEducation = "Education";
    private const string GroupOccupation = "Occupation";
    private const string GroupMaritalStatus = "Martial Status";
    private const string GroupReligion = "Religion";
    private const string GroupBillType = "BillType";
    private const string GroupGuardian = "GuardianRelation";
    private const string GroupUPIType = "UPIType";
    private const string GroupOPType = "OPType";

    private static readonly ConcurrentDictionary<string, int> TokenCounters = new();

    private static string NowTimeString() => DateTime.Now.ToString("HH:mm");

    private static string? NormalizeGuardianGender(string? gender)
    {
        if (string.IsNullOrWhiteSpace(gender))
        {
            return gender;
        }

        var value = gender.Trim();

        return value.ToUpperInvariant() switch
        {
            "MALE" => "M",
            "FEMALE" => "F",
            _ => value.Length <= 5 ? value : value[..5]
        };
    }

    public OPRegistrationController()
    {
        var options = new DbContextOptionsBuilder<VLSHMSContext>()
            .UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection"))
            .Options;

        context = new VLSHMSContext(options);
        repository = new GenericRepository(context);
    }

    [HttpGet("RegisteredPatients")]
    public async Task<IActionResult> RegisteredPatients()
    {
        try
        {
            var compId = HttpContext.Session.GetString("CompId");

            var query = repository.GetQuery<PatReg>()
                .AsNoTracking()
                .Where(x => string.IsNullOrWhiteSpace(compId) || x.COMP_ID == compId);

            var patients = await query
                .OrderByDescending(x => x.PR_DT)
                .ThenByDescending(x => x.Id)
                .Take(100)
                .Select(x => new
                {
                    Id = x.Id,
                    UMRNo = x.UMR_NO,
                    PhoneNo = x.PR_TELPH,
                    PatientName = x.PR_NAME,
                    Prefix = x.PR_PREFIX,
                    Label = x.UMR_NO + ", " + (x.PR_TELPH ?? "") + ", " + (x.PR_PREFIX ?? "") + " " + (x.PR_NAME ?? "")
                })
                .ToListAsync();

            return Ok(patients);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load registered patients.", ex);
            return StatusCode(500, new { message = "Unable to load registered patients." });
        }
    }

    [HttpGet("RegisteredPatient/{umrNo}")]
    public async Task<IActionResult> RegisteredPatient(string umrNo)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(umrNo))
            {
                return BadRequest(new { message = "UMR number is required." });
            }

            var compId = HttpContext.Session.GetString("CompId");

            var patient = await repository.GetQuery<PatReg>()
                .AsNoTracking()
                .Where(x => x.UMR_NO == umrNo && (string.IsNullOrWhiteSpace(compId) || x.COMP_ID == compId))
                .OrderByDescending(x => x.PR_DT)
                .Select(x => new
                {
                    UMRNo = x.UMR_NO,
                    Prefix = x.PR_PREFIX,
                    PatientName = x.PR_NAME,
                    Gender = x.PR_SEX,
                    Age = x.PR_AGE,
                    AgeType = x.PR_DMY,
                    Dob = x.PR_DOB,
                    Village = x.PR_ADD1,
                    Mandal = x.PR_ADD2,
                    District = x.PR_ADD3,
                    State = x.PR_ADD4,
                    PhoneNo = x.PR_TELPH,
                    EmergencyNo = x.PR_TELPH2,
                    Religion = x.PR_RELIGION,
                    Occupation = x.PR_OCC,
                    Education = x.PR_QLFY,
                    BloodGroup = x.BLD_GRP,
                    Marital = x.PR_MARITAL,
                    Email = x.PR_EMAIL,
                    AadharNo = x.AADHAR_NO,
                    Source = x.PR_SOURCE,
                    Area = x.PR_AREA,
                    Referral = x.PR_REFERAL,
                    CompanyRef = x.COMP_REF,
                    AgeYears = x.AGE_YEARS,
                    AgeMonths = x.AGE_MONTHS,
                    AgeDays = x.AGE_DAYS,
                })
                .FirstOrDefaultAsync();

            if (patient is null)
            {
                return NotFound(new { message = "Registered patient was not found." });
            }

            return Ok(patient);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load registered patient.", ex);
            return StatusCode(500, new { message = "Unable to load registered patient." });
        }
    }

    [HttpGet("GetAllMasters")]
    public async Task<IActionResult> GetAllMasters()
    {
        try
        {
            var prefixes = await repository.GetQuery<Prefix>()
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.PrefixName)
                .Select(x => new { x.Id, Name = x.PrefixName, x.GenderMapping })
                .ToListAsync();

            var genders = await repository.GetQuery<GenderMaster>()
                .AsNoTracking()
                .Where(x => x.IsActive ?? false)
                .OrderBy(x => x.GenderName)
                .Select(x => new { x.Id, Name = x.GenderName, ShortName = x.GenderShortName })
                .ToListAsync();

            var categories = await repository.GetQuery<Category>()
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.SeqNo)
                .ThenBy(x => x.CategoryName)
                .Select(x => new { x.Id, Name = x.CategoryName, Group = x.CategoryGroup })
                .ToListAsync();

            var villagesRaw = await repository.GetQuery<VillageMandal>()
                .AsNoTracking()
                .Select(x => new { x.Vilname, x.ManName, x.DisName, x.StateName })
                .ToListAsync();

            var villages = villagesRaw
                .Where(x => !string.IsNullOrWhiteSpace(x.Vilname))
                .Select(x => x.Vilname!.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .OrderBy(x => x)
                .Select((name, idx) => new { Id = idx + 1, Name = name })
                .ToList();

            var mandals = villagesRaw
                .Where(x => !string.IsNullOrWhiteSpace(x.ManName))
                .Select(x => x.ManName!.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .OrderBy(x => x)
                .Select((name, idx) => new { Id = idx + 1, Name = name })
                .ToList();

            var districts = villagesRaw
                .Where(x => !string.IsNullOrWhiteSpace(x.DisName))
                .Select(x => x.DisName!.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .OrderBy(x => x)
                .Select((name, idx) => new { Id = idx + 1, Name = name })
                .ToList();

            var villageMap = villagesRaw
                .Where(x => !string.IsNullOrWhiteSpace(x.Vilname))
                .Select(x => new { Village = x.Vilname!.Trim(), Mandal = x.ManName?.Trim(), District = x.DisName?.Trim(), State = x.StateName?.Trim(), })
                .ToList();

            var consultants = await repository.GetQuery<SerMast>()
                .AsNoTracking()
                .Where(x => x.SER_CAT == "doc" && !string.IsNullOrWhiteSpace(x.SER_CODE) && !string.IsNullOrWhiteSpace(x.SER_NAME))
                .OrderBy(x => x.SER_NAME)
                .Select(x => new { Code = x.SER_CODE, Name = x.SER_NAME, DeptCode = x.SER_DEPT })
                .ToListAsync();

            var companies = await repository.GetQuery<EmpComp>()
                  .AsNoTracking()
                  .Where(x => x.ECSTATUS == "Y" && x.ECCODE != null && x.ECCODE != "" && x.ECNAME != null && x.ECNAME != "")
                  .OrderBy(x => x.ECNAME)
                  .Select(x => new { x.Id, Code = x.ECCODE, Name = x.ECNAME, SerRate = x.SERRATE, Category = x.ECCAT, OPCRF = x.OPCRF, GMode = x.GMODE })
                  .ToListAsync();

            var referrals = await repository.GetQuery<ReferralMaster>()
                .AsNoTracking()
                .Where(x => !string.IsNullOrEmpty(x.RD_NAME))
                .OrderBy(x => x.RD_NAME)
                .Select(x => new { Id = x.id, Name = x.RD_NAME, Type = x.RD_TYPE })
                .ToListAsync();

            List<object> ByGroup(string group) => categories
                .Where(x => string.Equals(x.Group, group, StringComparison.OrdinalIgnoreCase))
                .Select(x => new { x.Id, x.Name })
                .Cast<object>()
                .ToList();

            return Ok(new
            {
                Prefix = prefixes,
                Gender = genders,
                BloodGroup = ByGroup(GroupBloodGroup),
                PayMode = ByGroup(GroupPayMode),
                Education = ByGroup(GroupEducation),
                Occupation = ByGroup(GroupOccupation),
                MaritalStatus = ByGroup(GroupMaritalStatus),
                Religion = ByGroup(GroupReligion),
                BillType = ByGroup(GroupBillType),
                UPIType = ByGroup(GroupUPIType),
                Guardian = ByGroup(GroupGuardian),
                OpType = ByGroup(GroupOPType),
                Village = villages,
                Mandal = mandals,
                District = districts,
                VillageMap = villageMap,
                Consultant = consultants,
                Company = companies,
                Referral = referrals
            });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load OPRegistration masters.", ex);
            return StatusCode(500, new { message = "Unable to load masters." });
        }
    }

    [HttpGet("DepartmentByConsultant/{consultantCode}")]
    public async Task<IActionResult> DepartmentByConsultant(string consultantCode)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(consultantCode))
            {
                return BadRequest(new { message = "Consultant is required." });
            }

            var data = await repository.GetQuery<SerMast>()
                        .Where(x => x.SER_CODE == consultantCode)
                        .Select(x => new
                        {
                            DeptCode = x.SER_DEPT,
                            ValidateDays = x.RcDays,
                            OPFee = x.SRate1
                        }).FirstOrDefaultAsync();

            if (data == null || string.IsNullOrWhiteSpace(data.DeptCode))
            {
                return Ok(new { DeptCode = (string?)null, DeptName = (string?)null });
            }

            var deptName = await repository.GetQuery<DeptMast>()
                .AsNoTracking()
                .Where(x => x.D_CODE == data.DeptCode)
                .Select(x => x.D_NAME)
                .FirstOrDefaultAsync();

            return Ok(new
            {
                DeptCode = data.DeptCode,
                DeptName = deptName,
                ValidateDays = data.ValidateDays,
                OPFee = data.OPFee
            });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load department by consultant.", ex);
            return StatusCode(500, new { message = "Unable to load department." });
        }
    }

    [HttpGet("NextToken/{consultantCode}")]
    public async Task<IActionResult> NextToken(string consultantCode)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(consultantCode))
            {
                return BadRequest(new { message = "Consultant is required." });
            }

            var now = DateTime.Now;
            var session = now.Hour < 12 ? "AM" : "PM";

            // Query OutPat table for today's records for this consultant and examine TOKEN_NO values
            var today = now.Date;
            var tokens = await repository.GetQuery<OutPat>()
                .AsNoTracking()
                .Where(x => x.OP_CONDOC == consultantCode && x.OP_DT.HasValue && x.OP_DT.Value.Date == today)
                .Select(x => x.TOKEN_NO)
                .ToListAsync();

            int maxToken = 0;
            foreach (var t in tokens)
            {
                if (!t.HasValue) continue;
                // try parse integer token values; ignore non-numeric tokens
                if (t.Value > maxToken) maxToken = t.Value;
            }

            var next = maxToken + 1;

            return Ok(new { TokenNo = next, Session = session, Date = now.Date });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to generate token.", ex);
            return StatusCode(500, new { message = "Unable to generate token." });
        }
    }
    [HttpGet("GenerateNumbers/{type}")]
    public async Task<IActionResult> GenerateNumbersAsync(string type)
    {
        try
        {
            var userId = HttpContext.Session.GetString("UserId");
            var umrResult = await new SequenceNumberGeneration().GenerateSequenceNumberAsync("Registration", userId);

            if (!umrResult.Success)
            {
                return Ok(new
                {
                    UMRNo = "",
                    OPNo = "",
                    Warning = umrResult.Warning
                });
            }

            string opNo = "";
            string warning = umrResult.Warning ?? string.Empty;

            if (type?.ToUpper() == "CONSULTATION")
            {
                var opResult = await new SequenceNumberGeneration().GenerateSequenceNumberAsync("OutPatient", userId);

                if (opResult.Success)
                {
                    opNo = opResult.Number;
                }

                if (!string.IsNullOrWhiteSpace(opResult.Warning))
                {
                    warning = string.IsNullOrWhiteSpace(warning)
                        ? opResult.Warning
                        : $"{warning} {opResult.Warning}";
                }
            }

            return Ok(new
            {
                UMRNo = umrResult.Number,
                OPNo = opNo,
                Warning = warning
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, ex.Message);
        }
    }

    [HttpGet("RegistrationFee")]
    public async Task<IActionResult> RegistrationFee()
    {
        try
        {
            var compId = HttpContext.Session.GetString("CompId");
            if (string.IsNullOrWhiteSpace(compId))
            {
                compId = HttpContext.Session.GetString("compId");
            }

            if (string.IsNullOrWhiteSpace(compId))
            {
                return Ok(new { RegFee = 0 });
            }

            var regFee = repository.FindOne<ZonalInf>(x => x.Z_CODE == compId)?.REG_FEES ?? 0;
            return Ok(new { RegFee = regFee });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load registration fee.", ex);
            return StatusCode(500, new { message = "Unable to load registration fee." });
        }
    }

    [HttpGet("ReviewByOpNo/{opNo}")]
    public async Task<IActionResult> ReviewByOpNo(string opNo)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(opNo))
            {
                return BadRequest(new { message = "OP number is required." });
            }

            var op = await repository.GetQuery<OutPat>()
                .AsNoTracking()
                .Where(x => x.OP_NO == opNo)
                .OrderByDescending(x => x.OP_DT)
                .Select(x => new
                {
                    x.OP_NO,
                    x.OP_DT,
                    x.VAL_DT,
                    x.UMR_NO,
                    x.OP_CONDOC,
                    x.OP_DEPT,
                    x.OP_NAME,
                    x.OP_PREFIX,
                    x.OP_SEX,
                    x.OP_AGE,
                    x.OP_DMY,
                    x.AGE_YEARS,
                    x.AGE_MONTHS,
                    x.AGE_DAYS,
                    x.OP_DOB,
                    x.OP_TELPH,
                    x.OP_TELPH2,
                    x.OP_AREA,
                    x.OP_ADD1,
                    x.OP_ADD2,
                    x.OP_ADD3,
                    x.OP_ADD4,
                    x.OP_RELIGION,
                    x.COMP_REF,
                    x.PAY_MODE,
                    x.OP_TYPE,
                    x.OP_DIAG,
                    x.OP_NOTE,
                    x.OP_REFDOC,
                    x.IP_NO,
                    x.OP_FGNAME,
                    x.REL_SHIP,
                    x.OP_FGAGE,
                    x.OP_FGSEX,
                    x.OP_FGPHNO,
                    x.OP_FGADHAR,
                    x.OP_FGADD1,
                    x.OP_FGEDU,
                    x.OP_FGOCC,
                    x.pat_bp
                })
                .FirstOrDefaultAsync();

            if (op is null)
            {
                return NotFound(new { message = "OP record was not found." });
            }

            var allowedVisits = await repository.GetQuery<SerMast>()
                .AsNoTracking()
                .Where(x => x.SER_CODE == op.OP_CONDOC)
                .Select(x => x.RcVisits ?? 0)
                .FirstOrDefaultAsync();
            var validUpto = op.VAL_DT?.Date;
            var today = DateTime.Today;
            if (!validUpto.HasValue || today > validUpto.Value)
            {
                return BadRequest(new { message = "Review validity date has expired for this OP number." });
            }

            if (allowedVisits <= 0)
            {
                return BadRequest(new { message = "Review visits are not configured for this consultant." });
            }

            if (today == op.OP_DT)
            {
                return BadRequest(new { message = "Review visit is not permitted for the same day." });
            }

            var usedReviews = await repository.GetQuery<OutPat>()
                .AsNoTracking()
                .CountAsync(x => x.UMR_NO == op.UMR_NO
                    && x.OP_CONDOC == op.OP_CONDOC
                    && x.OP_REPTNO == op.OP_NO
                    && x.OP_DT.HasValue
                    && x.OP_DT.Value.Date <= validUpto.Value
                    && x.OP_TYPE != null
                    && x.OP_TYPE.Contains("Review"));

            if (usedReviews >= allowedVisits)
            {
                return BadRequest(new { message = "Review visit limit reached for this OP number." });
            }

            var deptName = await repository.GetQuery<DeptMast>()
                .AsNoTracking()
                .Where(x => x.D_CODE == op.OP_DEPT)
                .Select(x => x.D_NAME)
                .FirstOrDefaultAsync();

            return Ok(new
            {
                ReviewAllowed = true,
                AllowedVisits = allowedVisits,
                UsedReviews = usedReviews,
                UMRNo = op.UMR_NO,
                OPNo = op.OP_NO,
                PatientName = op.OP_NAME,
                Prefix = op.OP_PREFIX,
                Gender = op.OP_SEX,
                Age = op.OP_AGE,
                AgeType = op.OP_DMY,
                AgeYears = op.AGE_YEARS,
                AgeMonths = op.AGE_MONTHS,
                AgeDays = op.AGE_DAYS,
                Dob = op.OP_DOB,
                PhoneNo = op.OP_TELPH,
                EmergencyNo = op.OP_TELPH2,
                Address = op.OP_AREA ?? op.OP_ADD1,
                Village = op.OP_ADD1,
                Mandal = op.OP_ADD2,
                District = op.OP_ADD3,
                State = op.OP_ADD4,
                Religion = op.OP_RELIGION,
                Consultant = op.OP_CONDOC,
                Department = op.OP_DEPT,
                DepartmentName = deptName,
                Company = op.COMP_REF,
                PayMode = op.PAY_MODE,
                BillType = op.OP_TYPE,
                ValidUpto = op.VAL_DT,
                Diagnosis = op.OP_DIAG,
                Remarks = op.OP_NOTE,
                Referral = op.OP_REFDOC,
                IpNo = op.IP_NO,
                Guardian = op.OP_FGNAME,
                GuardianRelation = op.REL_SHIP,
                GuardianAge = op.OP_FGAGE,
                GuardianGender = op.OP_FGSEX,
                GuardianPhone = op.OP_FGPHNO,
                GuardianAadhar = op.OP_FGADHAR,
                GuardianAddress = op.OP_FGADD1,
                GuardianEducation = op.OP_FGEDU,
                GuardianOccupation = op.OP_FGOCC,
                Pulse = (decimal?)null,
                BP = op.pat_bp,
                RespRate = (decimal?)null,
                SPO2 = (decimal?)null,
                Temperature = (decimal?)null,
                Weight = (decimal?)null,
                Height = (decimal?)null,
                BMI = (decimal?)null,
                GRBS = (decimal?)null
            });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load OP review record.", ex);
            return StatusCode(500, new { message = "Unable to load OP review record." });
        }
    }

    [HttpGet("ReviewByIpNo")]
    public async Task<IActionResult> ReviewByIpNo([FromQuery] string ipNo)
    {
        try
        {
            ipNo = (ipNo ?? string.Empty).Trim().Trim('"', '\'');

            if (string.IsNullOrWhiteSpace(ipNo))
            {
                return BadRequest(new { message = "IP number is required." });
            }

            var ip = await repository.GetQuery<InPat>()
                .AsNoTracking()
                .Where(x => x.IP_NO == ipNo)
                .OrderByDescending(x => x.IP_DOA)
                .FirstOrDefaultAsync();

            if (ip is null)
            {
                return NotFound(new { message = "IP record was not found." });
            }

            if (ip.IP_STATUS != "Discharged")
            {
                return BadRequest(new { message = "Review visit is only permitted for discharged patients." });
            }

            var ipDetails = await repository.GetQuery<DbMast>()
                .AsNoTracking()
                .Where(x => x.IP_NO == ipNo)
                .OrderByDescending(x => x.IP_DOA)
                .FirstOrDefaultAsync();

            if (ipDetails is null)
            {
                return NotFound(new { message = "Billing details not found for this IP number." });
            }

            if (!ipDetails.NEXT_VISIT.HasValue)
            {
                return BadRequest(new { message = "Next visit date is not set for this IP number." });
            }

            var nextVisitDate = ipDetails.NEXT_VISIT.Value;

            var today = DateTime.Now.Date;

            if (today > nextVisitDate.Date)
            {
               return BadRequest(new { message = "Review date has expired and will not be allowed for this IP number." });
            }
            else
            {
                var alreadyReviewed = await repository.GetQuery<OutPat>()
                    .AsNoTracking()
                    .AnyAsync(x => x.IP_NO == ipNo);

                if (alreadyReviewed)
                {
                    return BadRequest(new { message = "Review already completed for this IP number." });
                }
            }

            var deptName = await repository.GetQuery<DeptMast>()
                .AsNoTracking()
                .Where(x => x.D_CODE == ip.IP_DEPT)
                .Select(x => x.D_NAME)
                .FirstOrDefaultAsync();

            return Ok(new
            {
                ReviewAllowed = true,
                UMRNo = ip.UMR_NO,
                IpNo = ip.IP_NO,
                PatientName = ip.IP_NAME,
                Prefix = ip.IP_PREFIX,
                Gender = ip.IP_SEX,
                Age = ip.IP_AGE,
                AgeType = ip.IP_DMY,
                AgeYears = ip.AGE_YEARS,
                AgeMonths = ip.AGE_MONTHS,
                AgeDays = ip.AGE_DAYS,
                Dob = ip.IP_DOB,
                PhoneNo = ip.IP_TELPH,
                EmergencyNo = ip.IP_TELPH2,
                Address = ip.IP_ADD1,
                Village = ip.IP_ADD1,
                Mandal = ip.IP_ADD2,
                District = ip.IP_ADD3,
                State = ip.IP_ADD4,
                Religion = ip.IP_RELIGION,
                Occupation = ip.IP_OCC,
                Education = ip.IP_QLFY,
                Marital = ip.IP_MARITAL,
                Email = ip.IP_EMAIL,
                AadharNo = ip.AADHAR_NO,
                Consultant = ip.IP_CONDOC,
                Department = ip.IP_DEPT,
                DepartmentName = deptName,
                Company = ip.COMP_REF,
                Diagnosis = ip.IP_DIAG,
                Remarks = ip.IP_NOTE,
                Referral = ip.IP_REFDOC,
                Guardian = ip.IP_FGNAME,
                GuardianRelation = ip.IP_RELSHIP
            });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load IP review record.", ex);
            return StatusCode(500, new { message = "Unable to load IP review record." });
        }
    }

    [HttpPost("Save")]
    public async Task<IActionResult> Save([FromBody] SaveOpRequest request)
    {
        try
        {
            if (request is null)
            {
                return BadRequest(new { message = "Request is empty." });
            }

            var isRegistration = request.IsRegistration;
            var isConsultation = request.IsConsultation;

            if (!isRegistration && !isConsultation)
            {
                return BadRequest(new { message = "Select Registration or Reg & Consultation." });
            }

            if (string.IsNullOrWhiteSpace(request.UMR_NO))
            {
                return BadRequest(new { message = "UMR number is required." });
            }

            var registrationFeeAmount = request.PR_FEE ?? 0;
            var shouldCollectRegistrationFee = isRegistration && registrationFeeAmount > 0;
            var hasSeparateRegistrationPayment = shouldCollectRegistrationFee
                && (request.REG_RECD_CASH.HasValue || request.REG_RECD_CARD.HasValue || request.REG_UPI.HasValue);
            var registrationPaidAmount = hasSeparateRegistrationPayment
                ? (request.REG_RECD_CASH ?? 0) + (request.REG_RECD_CARD ?? 0) + (request.REG_UPI ?? 0)
                : shouldCollectRegistrationFee && !isConsultation
                    ? (request.RECD_CASH ?? 0) + (request.RECD_CARD ?? 0) + (request.OP_UPI ?? 0)
                    : 0;

            if (shouldCollectRegistrationFee && registrationPaidAmount > registrationFeeAmount)
            {
                return BadRequest(new { message = "Registration payment amount cannot be more than registration fee." });
            }

            if (isRegistration)
            {
                var exists = await repository.GetQuery<PatReg>()
                    .AnyAsync(x => x.UMR_NO == request.UMR_NO);

                if (!exists)
                {
                    var registrationDueAmount = Math.Max(0, registrationFeeAmount - registrationPaidAmount);

                    repository.Add(new PatReg
                    {
                        COMP_ID = request.COMP_ID ?? string.Empty,
                        UMR_NO = request.UMR_NO,
                        PR_DT = DateTime.Now.Date,
                        PR_DOB = request.PR_DOB,
                        PR_PREFIX = request.PR_PREFIX,
                        PR_NAME = request.PR_NAME,
                        PR_SEX = request.PR_SEX,
                        PR_AGE = request.PR_AGE,
                        PR_DMY = request.PR_DMY,
                        PR_ADD1 = request.PR_ADD1,
                        PR_ADD2 = request.PR_ADD2,
                        PR_ADD3 = request.PR_ADD3,
                        PR_ADD4 = request.PR_ADD4,
                        PR_TELPH = request.PR_TELPH,
                        PR_TELPH2 = request.PR_TELPH2,
                        PR_RELIGION = request.PR_RELIGION,
                        PR_OCC = request.PR_OCC,
                        PR_QLFY = request.PR_QLFY,
                        BLD_GRP = request.BLD_GRP,
                        PR_MARITAL = request.PR_MARITAL,
                        PR_EMAIL = request.PR_EMAIL,
                        AADHAR_NO = request.AADHAR_NO,
                        PR_SOURCE = request.PR_SOURCE,
                        PR_AREA = request.PR_AREA,
                        AGE_YEARS = request.AGE_YEARS,
                        AGE_MONTHS = request.AGE_MONTHS,
                        AGE_DAYS = request.AGE_DAYS,
                        PR_FEE = request.PR_FEE,
                        Due_Amount = registrationDueAmount,
                        Due_Status = registrationDueAmount > 0 ? "Y" : "N",
                        RECD_CASH = hasSeparateRegistrationPayment ? request.REG_RECD_CASH : request.RECD_CASH,
                        RECD_CARD = hasSeparateRegistrationPayment ? request.REG_RECD_CARD : request.RECD_CARD,
                        RECD_UPI = hasSeparateRegistrationPayment ? request.REG_UPI : request.OP_UPI,
                        Card_Transaction_No = request.REG_CARD_TRANSACTION_NO ?? request.CARD_TRANSACTION_NO,
                        UPI_Transaction_No = request.REG_UPI_TRANSACTION_NO ?? request.UPI_TRANSACTION_NO,
                        PAY_MODE = request.REG_PAY_MODE ?? request.PAY_MODE,
                        BANK_NAME = request.REG_BANK_NAME ?? request.BANK_NAME,
                        COMP_REF = request.COMP_REF,
                        PR_REFERAL = request.PR_REFERAL,
                        CHQ_NO = request.REG_CHQ_NO ?? request.CHQ_NO,
                        CHQ_DT = request.CHQ_DT?.ToString("yyyy-MM-dd"),
                        G_MODE = request.G_MODE,
                        USER_ID = request.USER_ID,
                        PR_DAY = DateTime.Now.Day,
                        PR_MON = DateTime.Now.Month,
                        PR_YEAR = DateTime.Now.Year,
                        T_TIME = NowTimeString(),
                        createdon = DateTime.Now
                    });

                    await SaveFeeReceiptAsync(request, null);

                    var seqExists = repository.Find<SequenceGenerator>(sqg => sqg.ReceiptType == "Registration").FirstOrDefault();

                    if (seqExists != null)
                    {
                        string? format = new SequenceNumberGeneration().GetSequenceFormat(seqExists);

                        seqExists.LastSeqNumber = new SequenceNumberGeneration().ExtractSequenceNumber(request.UMR_NO, format);
                        seqExists.LastSeqNoCreatedOn = DateTime.Now;

                        repository.Update(seqExists);
                    }
                }
            }

            string? opNo = null;

            if (isConsultation)
            {
                var isReviewSave = request.OP_TYPE != null && request.OP_TYPE.Contains("Review");
                var isOpReviewSave = isReviewSave && !request.OP_TYPE!.Contains("IP Review");
                var reviewSourceOpNo = request.REVIEW_OP_NO ?? request.OP_NO;
                opNo = isOpReviewSave ? reviewSourceOpNo : request.OP_NO;

                if (isOpReviewSave && string.IsNullOrWhiteSpace(reviewSourceOpNo))
                {
                    return BadRequest(new { message = "OP number is required for review save." });
                }

                if (!isOpReviewSave && string.IsNullOrWhiteSpace(opNo))
                {
                    return BadRequest(new { message = "OP number is required." });
                }

                var consultationGross = request.OP_FEE ?? 0;
                var consultationDiscount = Math.Min(consultationGross, request.DISCOUNT_AMOUNT ?? 0);
                var consultationNet = Math.Max(0, consultationGross - consultationDiscount);
                var (_, opCashAmount, opCardAmount, opUpiAmount) = SplitReceiptPayments(
                    request,
                    consultationNet,
                    hasSeparateRegistrationPayment ? 0 : (request.PR_FEE ?? 0));
                var consultationPaidAmount = opCashAmount + opCardAmount + opUpiAmount;
                var consultationDueAmount = Math.Max(0, consultationNet - consultationPaidAmount);

                var op = new OutPat
                {
                    OP_NO = opNo,
                    OP_DT = request.OP_DT,
                    VAL_DT = request.VAL_DT,
                    UMR_NO = request.UMR_NO,
                    TRN_TYPE = "R",
                    OP_STATUS = "Registered",
                    OP_DAY = DateTime.Now.Day,
                    OP_MON = DateTime.Now.Month,
                    OP_YEAR = DateTime.Now.Year,
                    HOS_ID = request.COMP_ID,
                    G_MODE = request.G_MODE,
                    USER_ID = request.USER_ID,
                    T_TIME = NowTimeString(),
                    createdon = DateTime.Now
                };

                op.OP_DEPT = request.OP_DEPT;
                op.OP_NOTE = request.SHIFT;
                op.OP_CONDOC = request.OP_CONDOC;
                op.OP_TYPE = request.OP_TYPE;
                op.PAT_CRF = string.Equals(request.BILL_TYPE, "Cash", StringComparison.OrdinalIgnoreCase) ? "R" : string.Equals(request.BILL_TYPE, "Credit", StringComparison.OrdinalIgnoreCase) ? "C" : "R";
                op.TOKEN_NO = request.TOKEN_NO;
                op.OP_FEE = request.OP_FEE;
                op.Due_Amount = consultationDueAmount;
                op.Due_Status = consultationDueAmount > 0 ? "Y" : "N";
                op.AADHAR_NO = request.AADHAR_NO;
                op.SER_RATE = request.OP_PATCAT;
                op.OP_MARITAL = request.PR_MARITAL;
                op.OP_OCC = request.PR_OCC;
                op.OP_QLFY = request.PR_QLFY;
                op.OP_PATCAT = request.OP_PATCAT;
                op.COMP_REF = request.OP_COMPREF;
                op.OP_NAME = request.PR_NAME;
                op.OP_PREFIX = request.PR_PREFIX;
                op.OP_SEX = request.PR_SEX;
                op.OP_AGE = request.PR_AGE;
                op.OP_DMY = request.PR_DMY;
                op.OP_DOB = request.PR_DOB;
                op.OP_AREA = request.PR_AREA;
                op.OP_ADD1 = request.PR_ADD1;
                op.OP_ADD2 = request.PR_ADD2;
                op.OP_ADD3 = request.PR_ADD3;
                op.OP_ADD4 = request.PR_ADD4;
                op.OP_CITY = request.PR_ADD3;
                op.OP_TELPH = request.PR_TELPH;
                op.OP_RELIGION = request.PR_RELIGION;
                op.PAY_MODE = request.PAY_MODE;
                op.BANK_NAME = request.BANK_NAME;
                op.CHQ_NO = request.CHQ_NO;
                op.CHQ_DT = request.CHQ_DT;
                op.RECD_CASH = opCashAmount;
                op.RECD_CARD = opCardAmount;
                op.OP_UPI = opUpiAmount;
                op.Card_Transaction_No = request.CARD_TRANSACTION_NO;
                op.UPI_Transaction_No = request.UPI_TRANSACTION_NO;
                op.AGE_YEARS = request.AGE_YEARS;
                op.AGE_MONTHS = request.AGE_MONTHS;
                op.AGE_DAYS = request.AGE_DAYS;
                op.OP_DIAG = request.DIAGNOSIS;
                op.OP_REFDOC = request.REFERRAL;
                op.OP_REPTNO = isOpReviewSave ? reviewSourceOpNo : null;
                op.AUT_BY = request.AUTHORIZED_BY;
                op.IP_NO = request.IP_NO;
                op.pat_weight = request.WEIGHT;
                op.pat_bp = request.BP;
                op.pat_temp = request.TEMPERATURE;
                op.pat_rbs = request.GRBS;
                op.pat_spo2 = request.SPO2;
                op.pat_height = request.HEIGHT;
                op.HEART_RATE = request.PULSE;
                op.RESP_RATE = request.RESP_RATE;
                op.PAT_BMI = request.BMI;
                op.OP_FGNAME = request.GUARDIAN_NAME;
                op.REL_SHIP = request.GUARDIAN_RELATION;
                op.OP_FGAGE = request.GUARDIAN_AGE;
                op.OP_FGSEX = NormalizeGuardianGender(request.GUARDIAN_GENDER);
                op.OP_FGPHNO = request.GUARDIAN_PHONE;
                op.OP_FGADHAR = request.GUARDIAN_AADHAR;
                op.OP_FGADD1 = request.GUARDIAN_ADDRESS;
                op.OP_FGEDU = request.GUARDIAN_EDUCATION;
                op.OP_FGOCC = request.GUARDIAN_OCCUPATION;

                repository.Add(op);
                await SaveFeeReceiptAsync(request, opNo);

                if (!isOpReviewSave)
                {
                    var seqExists = repository.Find<SequenceGenerator>(x => x.ReceiptType == "OutPatient").FirstOrDefault() ?? throw new Exception("Sequence not found");
                    
                    if(seqExists != null)
                    {
                        string? format = new SequenceNumberGeneration().GetSequenceFormat(seqExists);

                        seqExists.LastSeqNumber = new SequenceNumberGeneration().ExtractSequenceNumber(opNo, format);
                        seqExists.LastSeqNoCreatedOn = DateTime.Now;
                        repository.Update(seqExists);
                    }                 
                }
            }

            await context.SaveChangesAsync();
            return Ok(new { message = "Saved successfully.", UMRNo = request.UMR_NO, OPNo = opNo });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to save OPRegistration.", ex);
            return StatusCode(500, new { message = "Unable to save." });
        }
    }
    private async Task SaveFeeReceiptAsync(SaveOpRequest request, string? opNo)
    {
        var isOpReceipt = !string.IsNullOrWhiteSpace(opNo);
        var consultationGross = request.OP_FEE ?? 0;
        var consultationDiscount = Math.Min(consultationGross, request.DISCOUNT_AMOUNT ?? 0);
        var consultationNet = Math.Max(0, consultationGross - consultationDiscount);
        var registrationAmount = request.PR_FEE ?? 0;
        var billAmount = isOpReceipt ? consultationGross : registrationAmount;
        var receiptAmount = isOpReceipt ? consultationNet : registrationAmount;
        var hasSeparateRegistrationPayment = registrationAmount > 0
            && (request.REG_RECD_CASH.HasValue || request.REG_RECD_CARD.HasValue || request.REG_UPI.HasValue);
        var (paymentMode, receiptCash, receiptCard, receiptUpi) = isOpReceipt
            ? SplitReceiptPayments(request, receiptAmount, hasSeparateRegistrationPayment ? 0 : registrationAmount)
            : SplitRegistrationReceiptPayments(request, receiptAmount);

        var fee = new FeeRept
        {
            REPT_NO = isOpReceipt ? opNo : request.UMR_NO,
            REPT_DT = DateTime.Now,
            TRN_TYPE = "R",

            // Type
            REPT_TYPE = isOpReceipt ? "OP" : "REG",

            PAT_CRF = request.OP_PATCAT,
            COMP_REF = request.COMP_ID,
            UMR_NO = request.UMR_NO,
            PAT_CAT = request.OP_PATCAT ?? "General",
            PAT_TYPE = "O",
            PAT_NO = isOpReceipt ? opNo : request.UMR_NO,

            // Patient
            PAT_NAME = request.PR_NAME,
            PAT_SEX = request.PR_SEX,
            PAT_AGE = request.PR_AGE?.ToString(),
            PAT_DMY = request.PR_DMY,

            // Service
            FEE_FOR = isOpReceipt ? "OP Consultation" : "OP Registration",
            CON_CODE = request.OP_CONDOC,
            PAT_DEPT = request.OP_DEPT,

            // Financial
            BILL_AMT = billAmount,
            REPT_AMT = receiptAmount,
            TOT_AMT = receiptAmount,

            RECD_CASH = receiptCash,
            RECD_CARD = receiptCard,
            UPI = receiptUpi.ToString(),

            // Payment
            PAY_MODE = paymentMode,
            BANK_NAME = isOpReceipt ? request.BANK_NAME : request.REG_BANK_NAME ?? request.BANK_NAME,
            CHQ_NO = isOpReceipt ? request.CHQ_NO : request.REG_CHQ_NO ?? request.CHQ_NO,
            CHQ_DT = request.CHQ_DT,
            REPT_SCH = request.SHIFT,

            // Notes
            NAR_REM = isOpReceipt ? "Towards OP Consultation Charges" : "Towards Registration Charges",

            // System
            HOS_ID = request.COMP_ID,
            G_MODE = request.G_MODE,
            USER_GS = request.USER_GS,
            USER_ID = request.USER_ID,
            T_TIME = NowTimeString(),
            T_DT = DateTime.Now.ToString("dd/MM/yyyy"),
            createdon = DateTime.Now
        };

        repository.Add(fee);
    }

    private static (string PaymentMode, decimal Cash, decimal Card, decimal Upi) SplitReceiptPayments(
        SaveOpRequest request,
        decimal receiptAmount,
        decimal skipAmount)
    {
        var remainingSkip = Math.Max(0, skipAmount);
        var remainingReceipt = Math.Max(0, receiptAmount);
        var cash = request.RECD_CASH ?? 0;
        var card = request.RECD_CARD ?? 0;
        var upi = request.OP_UPI ?? 0;

        decimal Take(ref decimal source)
        {
            var skipped = Math.Min(source, remainingSkip);
            source -= skipped;
            remainingSkip -= skipped;

            var taken = Math.Min(source, remainingReceipt);
            source -= taken;
            remainingReceipt -= taken;
            return taken;
        }

        var receiptCash = Take(ref cash);
        var receiptCard = Take(ref card);
        var receiptUpi = Take(ref upi);

        var paymentMode = request.PAY_MODE;
        if (receiptCash > 0) paymentMode = "Cash";
        else if (receiptCard > 0) paymentMode = "Card";
        else if (receiptUpi > 0) paymentMode = "UPI";

        return (
            paymentMode ?? string.Empty,
            receiptCash,
            receiptCard,
            receiptUpi);
    }

    private static (string PaymentMode, decimal Cash, decimal Card, decimal Upi) SplitRegistrationReceiptPayments(
        SaveOpRequest request,
        decimal receiptAmount)
    {
        if (request.REG_RECD_CASH.HasValue || request.REG_RECD_CARD.HasValue || request.REG_UPI.HasValue)
        {
            var cash = Math.Min(request.REG_RECD_CASH ?? 0, receiptAmount);
            var remaining = Math.Max(0, receiptAmount - cash);
            var card = Math.Min(request.REG_RECD_CARD ?? 0, remaining);
            remaining = Math.Max(0, remaining - card);
            var upi = Math.Min(request.REG_UPI ?? 0, remaining);

            var paymentMode = request.REG_PAY_MODE;
            if (cash > 0) paymentMode = "Cash";
            else if (card > 0) paymentMode = "Card";
            else if (upi > 0) paymentMode = "UPI";

            return (paymentMode ?? string.Empty, cash, card, upi);
        }

        return SplitReceiptPayments(request, receiptAmount, 0);
    }
    [HttpGet("RegisteredUsers")]
    public async Task<IActionResult> GetAllRegisteredUsers()
    {
        try
        {
            var patReg = from pr in repository.GetQuery<PatReg>().AsNoTracking()
                         join G in repository.GetQuery<GenderMaster>() on pr.PR_SEX equals G.GenderShortName
                         join u in repository.GetQuery<Users>() on pr.USER_ID equals u.USER_ID
                         select new
                         {
                             id = pr.Id,
                             patientName = pr.PR_NAME,
                             umrNo = pr.UMR_NO,
                             age = pr.PR_AGE,
                             sex = G.GenderName,
                             registrationDate = pr.PR_DT,
                             phoneNo = pr.PR_TELPH == "0" ? "" : pr.PR_TELPH,
                             referalName = pr.PR_REFERAL,
                             regFee = pr.PR_FEE ?? 0,
                             payMode = pr.PAY_MODE,
                             transNo = "",
                             area = pr.PR_AREA,
                             bloodGroup = pr.BLD_GRP,
                             userName = u.USER_NAME,
                             transTime = pr.T_TIME,
                         };
            var items = await patReg.ToListAsync();
            Response.Headers["X-Record-Count"] = items.Count.ToString();
            return Ok(items);
        }
        catch (Exception ex)
        {
            Log.Error(ex.Message, ex);
            return StatusCode(500, new { message = "Unable to get the data" });
        }
    }

    [HttpGet("FilteredRegisteredUsers")]
    public async Task<IActionResult> GetFilteredAllRegisteredUsers([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate, [FromQuery] string? genderlist, [FromQuery] string? paymodelist, [FromQuery] string? empComplist, [FromQuery] int? fromAge, [FromQuery] int? toAge)
    {
        try
        {
            var sDate = startDate?.Date;
            var eDate = endDate?.Date;
            var genderFilter = PatientListFilterCode.NormalizeFilterParam(genderlist);
            var companyFilter = PatientListFilterCode.NormalizeFilterParam(empComplist);
            var payModeFilter = PatientListFilterCode.NormalizeFilterParam(paymodelist);

            var patRegQuery = repository.GetQuery<PatReg>().AsNoTracking();

            if (sDate.HasValue)
            {
                patRegQuery = patRegQuery.Where(pr => pr.PR_DT >= sDate.Value);
            }

            if (eDate.HasValue)
            {
                patRegQuery = patRegQuery.Where(pr => pr.PR_DT <= eDate.Value);
            }

            if (!string.IsNullOrWhiteSpace(genderFilter))
            {
                patRegQuery = patRegQuery.Where(pr => pr.PR_SEX != null && genderFilter.Contains((pr.PR_SEX ?? string.Empty).Trim().ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(companyFilter))
            {
                patRegQuery = patRegQuery.Where(pr => pr.COMP_REF != null && companyFilter.Contains((pr.COMP_REF ?? string.Empty).Trim().ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(payModeFilter))
            {
                patRegQuery = patRegQuery.Where(pr => pr.PAY_MODE != null && payModeFilter.Contains((pr.PAY_MODE ?? string.Empty).Trim().ToLower()));
            }

            if (fromAge.HasValue)
            {
                patRegQuery = patRegQuery.Where(pr => pr.PR_AGE.HasValue && pr.PR_AGE.Value >= fromAge.Value);
            }

            if (toAge.HasValue)
            {
                patRegQuery = patRegQuery.Where(pr => pr.PR_AGE.HasValue && pr.PR_AGE.Value <= toAge.Value);
            }

            var patReg = from pr in patRegQuery
                         join gender in repository.GetQuery<GenderMaster>() on pr.PR_SEX equals gender.GenderShortName into genderNames
                         from G in genderNames.DefaultIfEmpty()
                         join user in repository.GetQuery<Users>() on pr.USER_ID equals user.USER_ID into userNames
                         from u in userNames.DefaultIfEmpty()
                         select new
                         {
                             id = pr.Id,
                             patientName = pr.PR_NAME,
                             umrNo = pr.UMR_NO,
                             age = pr.PR_AGE,
                             sex = G.GenderName ?? pr.PR_SEX,
                             registrationDate = pr.PR_DT,
                             phoneNo = pr.PR_TELPH == "0" ? "" : pr.PR_TELPH,
                             referalName = pr.PR_REFERAL,
                             regFee = pr.PR_FEE ?? 0,
                             payMode = pr.PAY_MODE,
                             transNo = "",
                             area = pr.PR_AREA,
                             bloodGroup = pr.BLD_GRP,
                             userName = u.USER_NAME ?? "",
                             transTime = pr.T_TIME,
                         };
            var items = await patReg.ToListAsync();
            Response.Headers["X-Record-Count"] = items.Count.ToString();
            return Ok(items);
        }
        catch (Exception ex)
        {
            Log.Error(ex.Message, ex);
            return StatusCode(500, new { message = "Unable to get the data" });
        }
    }

    [HttpGet("OutPatientsList")]
    public async Task<IActionResult> GetOutPatientsList([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        try
        {
            var sDate = startDate?.Date;
            var eDate = endDate?.Date;

            var opQuery = repository.GetQuery<OutPat>().Where(op => (op.OP_STATUS == "Registered" || op.OP_STATUS == "Admitted")).AsNoTracking();

            if (sDate.HasValue)
            {
                opQuery = opQuery.Where(op => op.OP_DT >= sDate.Value);
            }

            if (eDate.HasValue)
            {
                opQuery = opQuery.Where(op => op.OP_DT <= eDate.Value);
            }
            var outPat = from op in opQuery
                         join G in repository.GetQuery<GenderMaster>() on op.OP_SEX equals G.GenderShortName
                         join u in repository.GetQuery<Users>() on op.USER_ID equals u.USER_ID
                         join Doc in repository.GetQuery<SerMast>() on op.OP_CONDOC equals Doc.SER_CODE into dNames
                         from D in dNames.DefaultIfEmpty()
                         join comp in repository.GetQuery<EmpComp>() on op.COMP_REF equals comp.ECCODE into cNames
                         from C in cNames.DefaultIfEmpty()
                         join rd in repository.GetQuery<ReferralMaster>() on op.OP_REFDOC equals rd.RD_CODE into rdNames
                         from refdoc in rdNames.DefaultIfEmpty()
                         select new
                         {
                             id = (op.OP_NO ?? string.Empty).ToLower().Replace("op", ""),
                             opNo = (op.OP_NO ?? string.Empty).ToLower().Replace("op", ""),
                             outpatientName = op.OP_NAME,
                             umrNo = op.UMR_NO,
                             age = op.OP_AGE,
                             sex = G.GenderName,
                             phoneNo = op.OP_TELPH ?? "",
                             visitDate = op.OP_DT,
                             department = op.OP_DEPT,
                             consultDoctor = D.SER_NAME,
                             token = op.TOKEN_NO,
                             cash = op.RECD_CASH ?? 0,
                             card = op.RECD_CARD ?? 0,
                             payMode = op.PAY_MODE,
                             consultfee = op.OP_FEE ?? 0,
                             status = op.OP_STATUS,
                             optype = op.OP_TYPE,
                             company = C.ECNAME,
                             userName = u.USER_NAME,
                             transTime = op.T_TIME,
                             shift = op.OP_NOTE
                         };
            var items = await outPat.ToListAsync();
            Response.Headers["X-Record-Count"] = items.Count.ToString();
            return Ok(items.Distinct());
        }
        catch (Exception ex)
        {
            Log.Error(ex.Message, ex);
            return StatusCode(500, new { message = "Unable to get the data" });
        }
    }

    [HttpGet("FilteredOutPatientsList")]
    public async Task<IActionResult> GetFilteredOutPatientsList([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate, [FromQuery] string? genderlist, [FromQuery] string? refdoclist, [FromQuery] string? doclist, [FromQuery] string? paymodelist, [FromQuery] string? billtypelist, [FromQuery] string? optypelist, [FromQuery] string? empComplist, [FromQuery] string? patcatlist, [FromQuery] string? deptlist, [FromQuery] string? upioptionlist, [FromQuery] int? fromAge, [FromQuery] int? toAge)
    {
        try
        {
            var sDate = startDate?.Date;
            var eDate = endDate?.Date;
            var genderFilter = PatientListFilterCode.NormalizeFilterParam(genderlist);
            var companyFilter = PatientListFilterCode.NormalizeFilterParam(empComplist);
            var payModeFilter = PatientListFilterCode.NormalizeFilterParam(paymodelist);
            var billtypelistFilter = PatientListFilterCode.NormalizeFilterParam(billtypelist);
            var upioptionlistFilter = PatientListFilterCode.NormalizeFilterParam(upioptionlist);
            var optypelistFilter = PatientListFilterCode.NormalizeFilterParam(optypelist);
            var patcatlistFilter = PatientListFilterCode.NormalizeFilterParam(patcatlist);
            var deptlistFilter = PatientListFilterCode.NormalizeFilterParam(deptlist);
            var doclistFilter = PatientListFilterCode.NormalizeFilterParam(doclist);
            var refdoclistFilter = PatientListFilterCode.NormalizeFilterParam(refdoclist);
            var opQuery = repository.GetQuery<OutPat>().Where(op => (op.OP_STATUS == "Registered" || op.OP_STATUS == "Admitted")).AsNoTracking();

            if (sDate.HasValue)
            {
                opQuery = opQuery.Where(op => op.OP_DT >= sDate.Value);
            }

            if (eDate.HasValue)
            {
                opQuery = opQuery.Where(op => op.OP_DT <= eDate.Value);
            }

            if (!string.IsNullOrWhiteSpace(genderFilter))
            {
                opQuery = opQuery.Where(op => op.OP_SEX != null && genderFilter.Contains((op.OP_SEX ?? string.Empty).Trim().ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(companyFilter))
            {
                opQuery = opQuery.Where(op => op.COMP_REF != null && companyFilter.Contains((op.COMP_REF ?? string.Empty).Trim().ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(payModeFilter))
            {
                opQuery = opQuery.Where(op => op.PAY_MODE != null && payModeFilter.Contains((op.PAY_MODE ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(billtypelistFilter))
            {
                opQuery = opQuery.Where(op => op.PAT_CRF != null && billtypelistFilter.Contains((op.PAT_CRF ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(upioptionlistFilter))
            {
                opQuery = opQuery.Where(op => op.OP_UPI.HasValue && upioptionlistFilter.Contains(op.OP_UPI.Value.ToString().Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(deptlistFilter))
            {
                opQuery = opQuery.Where(op => op.OP_DEPT != null && deptlistFilter.Contains((op.OP_DEPT ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(patcatlistFilter))
            {
                opQuery = opQuery.Where(op => op.OP_PATCAT != null && patcatlistFilter.Contains((op.OP_PATCAT ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(optypelistFilter))
            {
                opQuery = opQuery.Where(op => op.OP_TYPE != null && optypelistFilter.Contains((op.OP_TYPE ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(doclistFilter))
            {
                opQuery = opQuery.Where(op => op.OP_CONDOC != null && doclistFilter.Contains((op.OP_CONDOC ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(refdoclistFilter))
            {
                opQuery = opQuery.Where(op => op.OP_REFDOC != null && refdoclistFilter.Contains((op.OP_REFDOC ?? string.Empty).Trim().ToLower()));
            }
            if (fromAge.HasValue)
            {
                opQuery = opQuery.Where(op => op.OP_AGE.HasValue && op.OP_AGE.Value >= fromAge.Value);
            }
            if (toAge.HasValue)
            {
                opQuery = opQuery.Where(op => op.OP_AGE.HasValue && op.OP_AGE.Value <= toAge.Value);
            }
            var outPat = from op in opQuery
                         join G in repository.GetQuery<GenderMaster>() on op.OP_SEX equals G.GenderShortName
                         join u in repository.GetQuery<Users>() on op.USER_ID equals u.USER_ID
                         join Doc in repository.GetQuery<SerMast>() on op.OP_CONDOC equals Doc.SER_CODE into dNames
                         from D in dNames.DefaultIfEmpty()
                         join comp in repository.GetQuery<EmpComp>() on op.COMP_REF equals comp.ECCODE into cNames
                         from C in cNames.DefaultIfEmpty()
                         join rd in repository.GetQuery<ReferralMaster>() on op.OP_REFDOC equals rd.RD_CODE into rdNames
                         from refdoc in rdNames.DefaultIfEmpty()
                         select new
                         {
                             id = (op.OP_NO ?? string.Empty).ToLower().Replace("op", ""),
                             opNo = (op.OP_NO ?? string.Empty).ToLower().Replace("op", ""),
                             outpatientName = op.OP_NAME,
                             umrNo = op.UMR_NO,
                             age = op.OP_AGE,
                             sex = G.GenderName,
                             phoneNo = op.OP_TELPH,
                             visitDate = op.OP_DT,
                             department = op.OP_DEPT,
                             consultDoctor = D.SER_NAME,
                             token = op.TOKEN_NO,
                             cash = op.RECD_CASH ?? 0,
                             card = op.RECD_CARD ?? 0,
                             payMode = op.PAY_MODE,
                             consultfee = op.OP_FEE ?? 0,
                             status = op.OP_STATUS,
                             optype = op.OP_TYPE,
                             company = C.ECNAME,
                             userName = u.USER_NAME,
                             transTime = op.T_TIME,
                             shift = op.OP_NOTE
                         };
            var items = await outPat.ToListAsync();
            Response.Headers["X-Record-Count"] = items.Count.ToString();
            return Ok(items.Distinct());
        }
        catch (Exception ex)
        {
            Log.Error(ex.Message, ex);
            return StatusCode(500, new { message = "Unable to get the data" });
        }
    }

}
