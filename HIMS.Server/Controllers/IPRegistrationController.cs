using HIMS.Server.Data;
using HIMS.Server.Data.HelperClass;
using HIMS.Server.Models;
using HIMS.Server.Models.Requests;
using log4net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Concurrent;
using System.Text;
using System.Text.RegularExpressions;

namespace HIMS.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class IPRegistrationController : Controller
{
    private static readonly ILog Log = LogManager.GetLogger(typeof(IPRegistrationController));
    private static readonly ConcurrentDictionary<string, MasterProgress> MasterProgressStates = new();
    private readonly VLSHMSContext context;
    private readonly IRepository repository;
    private sealed record SequencePeriod(DateTime Start, DateTime End, DateTime FormatDate, string ReseedType, string? Warning);
    private sealed record MasterProgress(int Percentage, string Status, string Message);

    public IPRegistrationController()
    {
        var options = new DbContextOptionsBuilder<VLSHMSContext>()
            .UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection"))
            .Options;

        context = new VLSHMSContext(options);
        repository = new GenericRepository(context);
    }

    [HttpGet("Masters")]
    public async Task<IActionResult> Masters([FromQuery] string? requestId = null)
    {
        requestId = string.IsNullOrWhiteSpace(requestId) ? Guid.NewGuid().ToString("N") : requestId;
        void SetProgress(int percentage, string status, string message) =>
            MasterProgressStates[requestId] = new MasterProgress(percentage, status, message);

        try
        {
            SetProgress(5, "Loading", "Starting master data load...");

            var admissionTypes = await repository.GetQuery<Category>()
                .AsNoTracking()
                .Where(x => x.IsActive && x.CategoryGroup == "AdmissionType")
                .OrderBy(x => x.SeqNo)
                .ThenBy(x => x.CategoryName)
                .Select(x => new { x.Id, Name = x.CategoryName, Code = x.CategoryCode })
                .ToListAsync();
            SetProgress(25, "Loading", "Admission types loaded.");

            var guardianRelations = await repository.GetQuery<Category>()
                .AsNoTracking()
                .Where(x => x.IsActive && x.CategoryGroup == "GuardianRelation")
                .OrderBy(x => x.SeqNo)
                .ThenBy(x => x.CategoryName)
                .Select(x => new { x.Id, Name = x.CategoryName, Code = x.CategoryCode })
                .ToListAsync();

            var consultants = await repository.GetQuery<SerMast>()
                .AsNoTracking()
                .Where(x => x.SER_CAT == "doc" && !string.IsNullOrWhiteSpace(x.SER_CODE) && !string.IsNullOrWhiteSpace(x.SER_NAME))
                .OrderBy(x => x.SER_NAME)
                .Select(x => new { Code = x.SER_CODE, Name = x.SER_NAME, DeptCode = x.SER_DEPT })
                .ToListAsync();
            SetProgress(50, "Loading", "Consultants loaded.");

            var companies = await repository.GetQuery<EmpComp>()
                  .AsNoTracking()
                  .Where(x => x.ECSTATUS == "Y" && x.ECCODE != null && x.ECCODE != "" && x.ECNAME != null && x.ECNAME != "")
                  .OrderBy(x => x.ECNAME)
                  .Select(x => new { x.Id, Code = x.ECCODE, Name = x.ECNAME, SerRate = x.SERRATE, Category = x.ECCAT, OPCRF = x.OPCRF, IPCRF = x.IPCRF, GMode = x.GMODE })
                  .ToListAsync();
            SetProgress(75, "Loading", "Companies loaded.");

            var wards = await repository.GetQuery<SerMast>()
                .AsNoTracking()
                .Where(x => x.SER_CAT == "WRD" && !string.IsNullOrWhiteSpace(x.SER_CODE) && !string.IsNullOrWhiteSpace(x.SER_NAME))
                .OrderBy(x => x.SER_NAME)
                .Select(x => new { Code = x.SER_CODE, Name = x.SER_NAME })
                .ToListAsync();

            var hospital = await repository.GetQuery<ZonalInf>()
                .AsNoTracking()
                .OrderByDescending(x => x.Z_STATUS == "Y")
                .ThenBy(x => x.id)
                .Select(x => new
                {
                    Name = x.Z_NAME,
                    Address1 = x.Z_ADD1,
                    Address2 = x.Z_ADD2,
                    Address3 = x.Z_ADD3,
                    Address4 = x.Z_ADD4
                })
                .FirstOrDefaultAsync();
            SetProgress(100, "Completed", "Master data loaded.");

            return Ok(new { AdmissionTypes = admissionTypes, GuardianRelations = guardianRelations, Consultants = consultants, Companies = companies, Wards = wards, Hospital = hospital });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load IP registration masters.", ex);
            SetProgress(0, "Failed", "Unable to load IP registration masters. Please reload the page.");
            return StatusCode(500, new { message = "Unable to load IP registration masters." });
        }
    }

    [HttpGet("MastersProgress/{requestId}")]
    public IActionResult MastersProgress(string requestId)
    {
        if (MasterProgressStates.TryGetValue(requestId, out var progress))
        {
            return Ok(progress);
        }

        return Ok(new MasterProgress(0, "Loading", "Waiting for master data load..."));
    }

    [HttpGet("PackagesByDepartment")]
    public async Task<IActionResult> PackagesByDepartment([FromQuery] string? dept)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(dept))
            {
                return BadRequest(new { message = "Department is required." });
            }

            var packages = await repository.GetQuery<Packages>()
                .AsNoTracking()
                .Where(x => x.PDEPT == dept && (x.PKGTYPE == "Surgical" || x.PKGTYPE == "Medical"))
                .OrderBy(x => x.PNAME)
                .Select(x => new
                {
                    Code = x.PCODE,
                    Name = x.PNAME,
                    SerCode = string.IsNullOrWhiteSpace(x.PKGCODE) ? x.PCODE : x.PKGCODE,
                    PkgCat = x.PKGCAT,
                    Amount = x.PRATE1
                })
                .ToListAsync();

            return Ok(packages);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load packages by department.", ex);
            return StatusCode(500, new { message = "Unable to load packages." });
        }
    }

    [HttpGet("Beds")]
    public async Task<IActionResult> Beds([FromQuery] string? wardCode = null)
    {
        try
        {
            var bedsQuery =
                from room in repository.GetQuery<HospRoom>().AsNoTracking()
                join ward in repository.GetQuery<SerMast>().AsNoTracking().Where(x => x.SER_CAT == "WRD")
                    on room.HR_WARD equals ward.SER_CODE into wardNames
                from ward in wardNames.DefaultIfEmpty()
                where string.IsNullOrWhiteSpace(wardCode) || room.HR_WARD == wardCode
                orderby ward.SER_NAME, room.FLOOR_NO, room.ROOM_NO, room.BED_NO
                select new
                {
                    Code = room.HR_CODE,
                    WardCode = room.HR_WARD,
                    WardName = ward.SER_NAME,
                    RoomNo = room.ROOM_NO,
                    BedNo = room.BED_NO,
                    FloorType = room.FLOOR_NO,
                    WardType = room.ROOM_TYPE,
                    IsAvailable = room.HR_STATUS != null && room.HR_STATUS.ToUpper() == "YES"
                };

            return Ok(await bedsQuery.ToListAsync());
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load available IP beds.", ex);
            return StatusCode(500, new { message = "Unable to load bed details." });
        }
    }

    [HttpGet("UmrPatients")]
    public async Task<IActionResult> UmrPatients()
    {
        try
        {
            var compId = HttpContext.Session.GetString("CompId");
            var activeInPatients = repository.GetQuery<InPat>()
                .AsNoTracking()
                .Where(x => x.UMR_NO != null && x.UMR_NO != "" && (x.IP_DIS == null || x.IP_DIS != "Y"));

            var registered = await repository.GetQuery<PatReg>()
                .AsNoTracking()
                .Where(x => (string.IsNullOrWhiteSpace(compId) || x.COMP_ID == compId)
                    && !activeInPatients.Any(ip => ip.UMR_NO == x.UMR_NO))
                .OrderByDescending(x => x.PR_DT)
                .ThenByDescending(x => x.Id)
                .Take(200)
                .Select(x => new
                {
                    UMRNo = x.UMR_NO,
                    PhoneNo = x.PR_TELPH,
                    PatientName = x.PR_NAME,
                    Prefix = x.PR_PREFIX,
                    SortDate = x.PR_DT,
                    Id = x.Id
                }).ToListAsync();

            var outpatient = await repository.GetQuery<OutPat>()
                .AsNoTracking()
                .Where(x => x.UMR_NO != null && x.UMR_NO != ""
                    && !activeInPatients.Any(ip => ip.UMR_NO == x.UMR_NO))
                .OrderByDescending(x => x.OP_DT)
                .Take(200)
                .Select(x => new
                {
                    UMRNo = x.UMR_NO!,
                    PhoneNo = x.OP_TELPH,
                    PatientName = x.OP_NAME,
                    Prefix = x.OP_PREFIX,
                    SortDate = x.OP_DT,
                    Id = 0
                }).ToListAsync();

            var patients = registered
                .Concat(outpatient)
                .GroupBy(x => x.UMRNo)
                .Select(g => g.OrderByDescending(x => x.SortDate).ThenByDescending(x => x.Id).First())
                .OrderByDescending(x => x.SortDate)
                .Take(200)
                .Select(x => new
                {
                    x.UMRNo,
                    x.PhoneNo,
                    x.PatientName,
                    x.Prefix,
                    Label = x.UMRNo + ", " + (x.PhoneNo ?? "") + ", " + (x.Prefix ?? "") + " " + (x.PatientName ?? "")
                })
                .ToList();

            return Ok(patients);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load IP UMR patients.", ex);
            return StatusCode(500, new { message = "Unable to load UMR patients." });
        }
    }

    [HttpGet("PatientByUmr/{umrNo}")]
    public async Task<IActionResult> PatientByUmr(string umrNo)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(umrNo))
            {
                return BadRequest(new { message = "UMR number is required." });
            }

            var op = await repository.GetQuery<OutPat>()
                .AsNoTracking()
                .Where(x => x.UMR_NO == umrNo)
                .OrderByDescending(x => x.OP_DT)
                .Select(x => new
                {
                    Source = "OUT_PAT",
                    UMRNo = x.UMR_NO,
                    OPNo = x.OP_NO,
                    Prefix = x.OP_PREFIX,
                    PatientName = x.OP_NAME,
                    Gender = x.OP_SEX,
                    Age = x.OP_AGE,
                    AgeType = x.OP_DMY,
                    AgeYears = x.AGE_YEARS,
                    AgeMonths = x.AGE_MONTHS,
                    AgeDays = x.AGE_DAYS,
                    Village = x.OP_ADD1,
                    Mandal = x.OP_ADD2,
                    District = x.OP_ADD3,
                    State = x.OP_ADD4,
                    EmergencyNo = x.OP_TELPH2,
                    PhoneNo = x.OP_TELPH,
                    Religion = x.OP_RELIGION,
                    MaritalStatus = x.OP_MARITAL,
                    Education = x.OP_QLFY ?? x.OP_EDU,
                    Occupation = x.OP_OCC,
                    Referral = x.OP_REFDOC,
                    Diagnosis = x.OP_DIAG,
                    Consultant = x.OP_CONDOC,
                    Department = x.OP_DEPT,
                    Company = x.COMP_REF,
                    CompanyCategory = x.SER_RATE,
                    PatientCategory = x.OP_PATCAT,
                    AadharNo = x.AADHAR_NO
                })
                .FirstOrDefaultAsync();

            if (op is not null)
            {
                return Ok(op);
            }

            var compId = HttpContext.Session.GetString("CompId");
            var reg = await repository.GetQuery<PatReg>()
                .AsNoTracking()
                .Where(x => x.UMR_NO == umrNo && (string.IsNullOrWhiteSpace(compId) || x.COMP_ID == compId))
                .OrderByDescending(x => x.PR_DT)
                .Select(x => new
                {
                    Source = "PAT_REG",
                    UMRNo = x.UMR_NO,
                    OPNo = (string?)null,
                    Prefix = x.PR_PREFIX,
                    PatientName = x.PR_NAME,
                    Gender = x.PR_SEX,
                    Age = x.PR_AGE,
                    AgeType = x.PR_DMY,
                    AgeYears = x.AGE_YEARS,
                    AgeMonths = x.AGE_MONTHS,
                    AgeDays = x.AGE_DAYS,
                    Village = x.PR_ADD1,
                    Mandal = x.PR_ADD2,
                    District = x.PR_ADD3,
                    State = x.PR_ADD4,
                    EmergencyNo = x.PR_TELPH2,
                    PhoneNo = x.PR_TELPH,
                    Religion = x.PR_RELIGION,
                    MaritalStatus = x.PR_MARITAL,
                    Education = x.PR_QLFY,
                    Occupation = x.PR_OCC,
                    Referral = (string?)null,
                    Diagnosis = (string?)null,
                    Consultant = (string?)null,
                    Department = (string?)null,
                    Company = x.COMP_REF,
                    CompanyCategory = (string?)null,
                    PatientCategory = (string?)null,
                    AadharNo = x.AADHAR_NO
                })
                .FirstOrDefaultAsync();

            if (reg is null)
            {
                return NotFound(new { message = "UMR patient was not found." });
            }

            return Ok(reg);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load IP patient details.", ex);
            return StatusCode(500, new { message = "Unable to load IP patient details." });
        }
    }

    [HttpGet("PatientByOpNo/{opNo}")]
    public async Task<IActionResult> PatientByOpNo(string opNo)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(opNo))
            {
                return BadRequest(new { message = "OP number is required." });
            }

            var patient = await repository.GetQuery<OutPat>()
                .AsNoTracking()
                .Where(x => x.OP_NO == opNo)
                .OrderByDescending(x => x.OP_DT)
                .Select(x => new
                {
                    Source = "OUT_PAT",
                    UMRNo = x.UMR_NO,
                    OPNo = x.OP_NO,
                    Prefix = x.OP_PREFIX,
                    PatientName = x.OP_NAME,
                    Gender = x.OP_SEX,
                    Age = x.OP_AGE,
                    AgeType = x.OP_DMY,
                    AgeYears = x.AGE_YEARS,
                    AgeMonths = x.AGE_MONTHS,
                    AgeDays = x.AGE_DAYS,
                    Village = x.OP_ADD1,
                    Mandal = x.OP_ADD2,
                    District = x.OP_ADD3,
                    State = x.OP_ADD4,
                    EmergencyNo = x.OP_TELPH2,
                    PhoneNo = x.OP_TELPH,
                    Religion = x.OP_RELIGION,
                    MaritalStatus = x.OP_MARITAL,
                    Education = x.OP_QLFY ?? x.OP_EDU,
                    Occupation = x.OP_OCC,
                    Referral = x.OP_REFDOC,
                    Diagnosis = x.OP_DIAG,
                    Consultant = x.OP_CONDOC,
                    Department = x.OP_DEPT,
                    Company = x.COMP_REF,
                    CompanyCategory = x.SER_RATE,
                    PatientCategory = x.OP_PATCAT,
                    AadharNo = x.AADHAR_NO
                })
                .FirstOrDefaultAsync();

            if (patient is null)
            {
                return NotFound(new { message = "OP patient was not found." });
            }

            return Ok(patient);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load IP patient by OP number.", ex);
            return StatusCode(500, new { message = "Unable to load patient details by OP number." });
        }
    }

    [HttpGet("DepartmentByConsultant/{consultantCode}")]
    public async Task<IActionResult> DepartmentByConsultant(string consultantCode)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(consultantCode))
            {
                return Ok(new { DeptCode = (string?)null, DeptName = (string?)null });
            }

            var deptCode = await repository.GetQuery<SerMast>()
                .AsNoTracking()
                .Where(x => x.SER_CODE == consultantCode)
                .Select(x => x.SER_DEPT)
                .FirstOrDefaultAsync();

            var deptName = await repository.GetQuery<DeptMast>()
                .AsNoTracking()
                .Where(x => x.D_CODE == deptCode)
                .Select(x => x.D_NAME)
                .FirstOrDefaultAsync();

            return Ok(new { DeptCode = deptCode, DeptName = deptName });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load IP consultant department.", ex);
            return StatusCode(500, new { message = "Unable to load consultant department." });
        }
    }
    [HttpGet("NextIpNo")]
    public async Task<IActionResult> NextIpNo()
    {
        try
        {
            var userId = HttpContext.Session.GetString("UserId");
            var result = await new SequenceNumberGeneration().GenerateSequenceNumberAsync("InPatient", userId);

            if (!result.Success)
            {
                return Ok(new
                {
                    IPNo = "",
                    Warning = result.Warning
                });
            }

            return Ok(new
            {
                IPNo = result.Number,
                Warning = result.Warning
            });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to generate IP number.", ex);
            return StatusCode(500, new
            {
                message = "Unable to generate IP number."
            });
        }
    }

    [HttpPost("Save")]
    public async Task<IActionResult> Save([FromBody] SaveIpRequest request)
    {
        try
        {
            if (request is null)
            {
                return BadRequest(new { message = "Request is empty." });
            }

            if (string.IsNullOrWhiteSpace(request.IP_NO))
            {
                return BadRequest(new { message = "IP number is required." });
            }

            if (string.IsNullOrWhiteSpace(request.UMR_NO))
            {
                return BadRequest(new { message = "UMR number is required." });
            }

            if (await repository.GetQuery<InPat>().AnyAsync(x => x.IP_NO == request.IP_NO))
            {
                return BadRequest(new { message = "IP number already exists." });
            }

            var isPatientAlreadyAdmitted = await repository.GetQuery<InPat>()
                .AsNoTracking()
                .AnyAsync(x => x.UMR_NO == request.UMR_NO && (x.IP_DIS == null || x.IP_DIS != "Y"));

            if (isPatientAlreadyAdmitted)
            {
                return BadRequest(new { message = "Patient already admitted." });
            }

            var now = DateTime.Now;
            var ip = new InPat
            {
                IP_NO = request.IP_NO,
                IP_DOA = request.IP_DOA ?? now.Date,
                IP_TIME = string.IsNullOrWhiteSpace(request.IP_TIME) ? now.ToString("HH:mm") : request.IP_TIME,
                UMR_NO = request.UMR_NO,
                IP_REGNO = request.OP_NO,
                ADM_TYPE = request.ADM_TYPE,
                IP_PREFIX = request.IP_PREFIX,
                IP_NAME = request.IP_NAME,
                IP_SEX = request.IP_SEX,
                IP_AGE = request.IP_AGE,
                IP_DMY = request.IP_DMY,
                IP_DOB = request.IP_DOB,
                IP_ADD1 = request.IP_ADD1,
                IP_ADD2 = request.IP_ADD2,
                IP_ADD3 = request.IP_ADD3,
                IP_ADD4 = request.IP_ADD4,
                IP_CITY = request.IP_CITY,
                IP_PINCODE = request.IP_PINCODE,
                IP_TELPH = request.IP_TELPH,
                IP_TELPH2 = request.IP_TELPH2,
                IP_EMAIL = request.IP_EMAIL,
                IP_RELIGION = request.IP_RELIGION,
                IP_OCC = request.IP_OCC,
                IP_QLFY = request.IP_QLFY,
                IP_MARITAL = request.IP_MARITAL,
                IP_CONDOC = request.IP_CONDOC,
                IP_CONDOC2 = request.IP_CONDOC2,
                IP_CONDOC3 = request.IP_CONDOC3,
                IP_CONDOC4 = request.IP_CONDOC4,
                IP_CONDOC5 = request.IP_CONDOC5,
                IP_DEPT = request.IP_DEPT,
                IP_DEPT2 = request.IP_DEPT2,
                IP_DEPT3 = request.IP_DEPT3,
                IP_DEPT4 = request.IP_DEPT4,
                IP_DEPT5 = request.IP_DEPT5,
                PRES_DOC = request.IP_CONDOC,
                PRES_DEPT = request.IP_DEPT,
                IP_WARD = request.IP_WARD,
                PRES_WARD = request.IP_WARD,
                WD_TYPE = request.WD_TYPE,
                PRES_WDTYPE = request.WD_TYPE,
                BED_NO = request.BED_NO,
                PRES_BED = request.BED_NO,
                FLOOR_NO = request.FLOOR_NO,
                PRES_FLOOR = request.FLOOR_NO,
                IP_REFDOC = request.IP_REFDOC,
                IP_DIAG = request.IP_DIAG,
                IP_PATCAT = request.IP_PATCAT,
                PAT_CRF = request.PAT_CRF,
                COMP_REF = request.COMP_REF,
                SER_RATE = request.SER_RATE,
                AADHAR_NO = request.AADHAR_NO,
                MLC_NO = request.MLC_NO,
                CLAIM_NO = request.CLAIM_NO,
                IP_FGNAME = request.IP_FGNAME,
                IP_RELSHIP = request.IP_RELSHIP,
                IP_DIS_STATUS = request.IP_DIS_STATUS,
                INSUR_COMP = request.INSUR_COMP,
                EMP_CODE = request.EMP_CODE,
                EMP_NAME = request.EMP_NAME,
                EMP_DESG = request.EMP_DESG,
                REL_NAME = request.REL_NAME,
                REL_SHIP = request.REL_SHIP,
                POLICY_NO = request.POLICY_NO,
                EST_AMT = request.EST_AMT,
                IN_PATMEDCARD = request.IN_PATMEDCARD,
                IN_PATREFNO = request.IN_PATREFNO,
                SOCIAL_STATUS = request.SOCIAL_STATUS,
                PKG_YN = string.IsNullOrWhiteSpace(request.PKG_YN) ? "No" : request.PKG_YN,
                PKG_NAME = request.PKG_NAME,
                PKG_CODE = request.PKG_CODE,
                PKG_CAT = request.PKG_CAT,
                PKG_AMT = request.PKG_AMT,
                pkg_frdt = request.pkg_frdt,
                pkg_todt = request.pkg_todt,
                PKG_HOSPAMT = request.PKG_HOSPAMT,
                PKG_LABAMT = request.PKG_LABAMT,
                PKG_PHAAMT = request.PKG_PHAAMT,
                IP_STATUS = "Admitted",
                IP_DIS = "N",
                IP_DAY = now.Day,
                IP_MON = now.Month,
                IP_YEAR = now.Year,
                AGE_YEARS = request.AGE_YEARS,
                AGE_MONTHS = request.AGE_MONTHS,
                AGE_DAYS = request.AGE_DAYS,
                T_TIME = now.ToString("HH:mm"),
                createdon = now,
                USER_ID = request.USER_ID,
                IP_OD = "O"
            };

            repository.Add(ip);

            if (!string.IsNullOrWhiteSpace(request.SelectedBedCode))
            {
                var bed = await repository.GetQuery<HospRoom>().FirstOrDefaultAsync(x => x.HR_CODE == request.SelectedBedCode);
                if (bed != null)
                {
                    bed.IP_NO = request.IP_NO;
                    bed.HR_STATUS = "NO";
                    bed.BED_STATUS = "Booked";
                    repository.Update(bed);
                }
            }

            var sequence = await repository.GetQuery<SequenceGenerator>().FirstOrDefaultAsync(x => x.ReceiptType == "InPatient");

            if (sequence != null)
            {
                string? format = new SequenceNumberGeneration().GetSequenceFormat(sequence);

                sequence.LastSeqNumber = new SequenceNumberGeneration().ExtractSequenceNumber(request.IP_NO, format);
                sequence.LastSeqNoCreatedOn = now;

                repository.Update(sequence);
            }

            await context.SaveChangesAsync();

            return Ok(new { message = "Saved successfully.", IPNo = request.IP_NO });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to save IP registration.", ex);
            return StatusCode(500, new { message = "Unable to save IP registration." });
        }
    }

    [HttpPost("CallOff")]
    public async Task<IActionResult> CallOff([FromBody] CallOffIpRequest request)
    {
        try
        {
            if (request is null)
            {
                return BadRequest(new { message = "Request is empty." });
            }

            if (string.IsNullOrWhiteSpace(request.IP_NO))
            {
                return BadRequest(new { message = "IP number is required." });
            }

            if (string.IsNullOrWhiteSpace(request.CALLOFF_REASON))
            {
                return BadRequest(new { message = "Call off reason is required." });
            }

            if (string.IsNullOrWhiteSpace(request.CALL_OFF))
            {
                return BadRequest(new { message = "Present status is required." });
            }

            var ipNo = request.IP_NO.Trim();
            var ip = await repository.GetQuery<InPat>().FirstOrDefaultAsync(x => x.IP_NO == ipNo);
            if (ip == null)
            {
                return NotFound(new { message = "IP number was not found." });
            }

            ip.CALL_OFF = request.CALL_OFF.Trim();
            ip.CALLOFF_REASON = request.CALLOFF_REASON.Trim();
            repository.Update(ip);
            await context.SaveChangesAsync();

            return Ok(new { message = "Call off updated successfully." });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to update IP call off.", ex);
            return StatusCode(500, new { message = "Unable to update IP call off." });
        }
    }

    [HttpGet("CallOffPatients")]
    public async Task<IActionResult> CallOffPatients()
    {
        try
        {
            var patients = await repository.GetQuery<InPat>().AsNoTracking()
                .Where(x => x.IP_NO != null && x.IP_NO != "" && x.IP_STATUS != "Cancelled" && (x.IP_DIS == null || x.IP_DIS != "Y"))
                .OrderByDescending(x => x.IP_DOA)
                .Take(250)
                .Select(x => new
                {
                    IPNo = x.IP_NO,
                    PhoneNo = x.IP_TELPH,
                    PatientName = x.IP_NAME,
                    CallOff = x.CALL_OFF
                })
                .ToListAsync();

            return Ok(patients);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load call off IP patients.", ex);
            return StatusCode(500, new { message = "Unable to load IP patients." });
        }
    }

    [HttpGet("CallOffPatient/{ipNo}")]
    public async Task<IActionResult> CallOffPatient(string ipNo)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(ipNo))
            {
                return BadRequest(new { message = "IP number is required." });
            }

            var ip = await repository.GetQuery<InPat>().AsNoTracking()
                .Where(x => x.IP_NO == ipNo.Trim())
                .Select(x => new
                {
                    IPNo = x.IP_NO,
                    PhoneNo = x.IP_TELPH,
                    PatientName = x.IP_NAME,
                    CallOff = x.CALL_OFF
                })
                .FirstOrDefaultAsync();

            if (ip == null)
            {
                return NotFound(new { message = "IP number was not found." });
            }

            return Ok(ip);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load call off IP patient.", ex);
            return StatusCode(500, new { message = "Unable to load IP patient." });
        }
    }

    [HttpGet("CancelPatients")]
    public async Task<IActionResult> CancelPatients()
    {
        try
        {
            var patients = await repository.GetQuery<InPat>().AsNoTracking()
                .Where(x => x.IP_NO != null
                    && x.IP_NO != ""
                    && x.IP_STATUS == "Admitted"
                    && x.IP_DIS == "N")
                .OrderByDescending(x => x.IP_DOA)
                .Take(250)
                .Select(x => new
                {
                    IPNo = x.IP_NO,
                    PhoneNo = x.IP_TELPH,
                    PatientName = x.IP_NAME
                })
                .ToListAsync();

            return Ok(patients);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to load cancel IP patients.", ex);
            return StatusCode(500, new { message = "Unable to load admitted IP patients." });
        }
    }

    [HttpPost("Cancel")]
    public async Task<IActionResult> Cancel([FromBody] CancelIpRequest request)
    {
        try
        {
            if (request is null)
            {
                return BadRequest(new { message = "Request is empty." });
            }

            if (string.IsNullOrWhiteSpace(request.IP_NO))
            {
                return BadRequest(new { message = "IP number is required." });
            }

            if (string.IsNullOrWhiteSpace(request.IP_REASON))
            {
                return BadRequest(new { message = "Cancel reason is required." });
            }

            var ipNo = request.IP_NO.Trim();
            var ip = await repository.GetQuery<InPat>().FirstOrDefaultAsync(x => x.IP_NO == ipNo);
            if (ip == null)
            {
                return NotFound(new { message = "IP number was not found." });
            }

            ip.IP_STATUS = "Cancelled";
            ip.IP_DIS = "Y";
            ip.IP_REASON = request.IP_REASON.Trim();
            repository.Update(ip);
            await context.SaveChangesAsync();

            return Ok(new { message = "IP cancelled successfully." });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to cancel IP admission.", ex);
            return StatusCode(500, new { message = "Unable to cancel IP admission." });
        }
    }

    [HttpGet("InPatientsList")]
    public async Task<IActionResult> GetInPatientsList([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        try
        {
            var sDate = startDate?.Date;
            var eDate = endDate?.Date;


            var ipQuery = repository.GetQuery<InPat>().AsNoTracking();

            if (sDate.HasValue)
            {
                ipQuery = ipQuery.Where(op => op.IP_DOA >= sDate.Value);
            }

            if (eDate.HasValue)
            {
                ipQuery = ipQuery.Where(op => op.IP_DOA <= eDate.Value);
            }

            var inPat = from ip in ipQuery
                        join gender in repository.GetQuery<GenderMaster>() on ip.IP_SEX equals gender.GenderShortName into genderNames
                        from G in genderNames.DefaultIfEmpty()
                        join user in repository.GetQuery<Users>() on ip.USER_ID equals user.USER_ID into userNames
                        from u in userNames.DefaultIfEmpty()
                        join ward in repository.GetQuery<SerMast>() on ip.IP_WARD equals ward.SER_CODE into wNames
                        from W in wNames.DefaultIfEmpty()
                        join Doc in repository.GetQuery<SerMast>() on ip.IP_CONDOC equals Doc.SER_CODE into dNames
                        from D in dNames.DefaultIfEmpty()
                        join comp in repository.GetQuery<EmpComp>() on ip.COMP_REF equals comp.ECCODE into cNames
                        from C in cNames.DefaultIfEmpty()
                        select new
                        {
                            id = ip.Id,
                            ipNo = ip.IP_NO,
                            inpatientName = ip.IP_NAME,
                            umrNo = ip.UMR_NO,
                            age = ip.IP_AGE,
                            sex = G.GenderName ?? ip.IP_SEX,
                            admissionDate = ip.IP_DOA,
                            department = ip.IP_DEPT,
                            wardName = (W.SER_NAME ?? string.Empty) + " - " + (ip.BED_NO ?? string.Empty),
                            consultDoctor = D.SER_NAME,
                            patCat = ip.IP_PATCAT,
                            company = C.ECNAME,
                            discharged = ip.IP_DIS ?? "",
                            status = ip.IP_STATUS ?? "",
                            userName = u.USER_NAME ?? "",
                            transTime = ip.T_TIME,
                            phoneNo = ip.IP_TELPH ?? "",
                        };

            var items = await inPat.ToListAsync();
            Response.Headers["X-Record-Count"] = items.Count.ToString();

            return Ok(items);
        }
        catch (Exception ex)
        {
            Log.Error(ex.Message, ex);
            return StatusCode(500, new { message = "Unable to get the data" });
        }
    }

    [HttpGet("FilteredInPatientsList")]
    public async Task<IActionResult> GetFilteredInPatientsList([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate, [FromQuery] string? genderlist, [FromQuery] string? refdoclist, [FromQuery] string? doclist, [FromQuery] string? paymodelist, [FromQuery] string? billtypelist, [FromQuery] string? optypelist, [FromQuery] string? empComplist, [FromQuery] string? wordlist, [FromQuery] string? patcatlist, [FromQuery] string? deptlist, [FromQuery] int? fromAge, [FromQuery] int? toAge)
    {
        try
        {
            var sDate = startDate?.Date;
            var eDate = endDate?.Date;
            var genderFilter = PatientListFilterCode.NormalizeFilterParam(genderlist);
            var companyFilter = PatientListFilterCode.NormalizeFilterParam(empComplist);
            var billtypelistFilter = PatientListFilterCode.NormalizeFilterParam(billtypelist);
            var optypelistFilter = PatientListFilterCode.NormalizeFilterParam(optypelist);
            var patcatlistFilter = PatientListFilterCode.NormalizeFilterParam(patcatlist);
            var deptlistFilter = PatientListFilterCode.NormalizeFilterParam(deptlist);
            var doclistFilter = PatientListFilterCode.NormalizeFilterParam(doclist);
            var refdoclistFilter = PatientListFilterCode.NormalizeFilterParam(refdoclist);
            var wordlistFilter = PatientListFilterCode.NormalizeFilterParam(wordlist);

            var ipQuery = repository.GetQuery<InPat>().AsNoTracking();

            if (sDate.HasValue)
            {
                ipQuery = ipQuery.Where(op => op.IP_DOA >= sDate.Value);
            }

            if (eDate.HasValue)
            {
                ipQuery = ipQuery.Where(op => op.IP_DOA <= eDate.Value);
            }

            if (!string.IsNullOrWhiteSpace(genderFilter))
            {
                ipQuery = ipQuery.Where(op => op.IP_SEX != null && genderFilter.Contains((op.IP_SEX ?? string.Empty).Trim().ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(companyFilter))
            {
                ipQuery = ipQuery.Where(op => op.COMP_REF != null && companyFilter.Contains((op.COMP_REF ?? string.Empty).Trim().ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(billtypelist))
            {
                ipQuery = ipQuery.Where(op => op.PAT_CRF != null && billtypelist.Contains((op.PAT_CRF ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(deptlist))
            {
                ipQuery = ipQuery.Where(op => op.IP_DEPT != null && deptlist.Contains((op.IP_DEPT ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(patcatlist))
            {
                ipQuery = ipQuery.Where(op => op.IP_PATCAT != null && patcatlist.Contains((op.IP_PATCAT ?? string.Empty).Trim().ToLower()));
            }

            if (!string.IsNullOrWhiteSpace(doclist))
            {
                ipQuery = ipQuery.Where(op => op.IP_CONDOC != null && doclist.Contains((op.IP_CONDOC ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(refdoclistFilter))
            {
                ipQuery = ipQuery.Where(op => op.IP_REFDOC != null && refdoclistFilter.Contains((op.IP_REFDOC ?? string.Empty).Trim().ToLower()));
            }
            if (!string.IsNullOrWhiteSpace(wordlistFilter))
            {
                ipQuery = ipQuery.Where(op => op.IP_WARD != null && wordlistFilter.Contains((op.IP_WARD ?? string.Empty).Trim().ToLower()));
            }
            if (fromAge.HasValue)
            {
                ipQuery = ipQuery.Where(op => op.IP_AGE.HasValue && op.IP_AGE.Value >= fromAge.Value);
            }
            if (toAge.HasValue)
            {
                ipQuery = ipQuery.Where(op => op.IP_AGE.HasValue && op.IP_AGE.Value <= toAge.Value);
            }
            var query = from ip in ipQuery
                        join gender in repository.GetQuery<GenderMaster>() on ip.IP_SEX equals gender.GenderShortName into genderNames
                        from G in genderNames.DefaultIfEmpty()
                        join user in repository.GetQuery<Users>() on ip.USER_ID equals user.USER_ID into userNames
                        from u in userNames.DefaultIfEmpty()
                        join ward in repository.GetQuery<SerMast>() on ip.IP_WARD equals ward.SER_CODE into wNames
                        from W in wNames.DefaultIfEmpty()
                        join Doc in repository.GetQuery<SerMast>() on ip.IP_CONDOC equals Doc.SER_CODE into dNames
                        from D in dNames.DefaultIfEmpty()
                        join comp in repository.GetQuery<EmpComp>() on ip.COMP_REF equals comp.ECCODE into cNames
                        from C in cNames.DefaultIfEmpty()
                        select new
                        {
                            id = ip.Id,
                            ipNo = ip.IP_NO,
                            inpatientName = ip.IP_NAME,
                            umrNo = ip.UMR_NO,
                            age = ip.IP_AGE,
                            sex = G.GenderName ?? ip.IP_SEX,
                            admissionDate = ip.IP_DOA,
                            department = ip.IP_DEPT,
                            wardName = (W.SER_NAME ?? string.Empty) + " - " + (ip.BED_NO ?? string.Empty),
                            consultDoctor = D.SER_NAME,
                            patCat = ip.IP_PATCAT,
                            company = C.ECNAME,
                            discharged = ip.IP_DIS ?? "",
                            status = ip.IP_STATUS ?? "",
                            userName = u.USER_NAME ?? "",
                            transTime = ip.T_TIME,
                            phoneNo = ip.IP_TELPH ?? "",
                        };

            var items = await query.ToListAsync();
            Response.Headers["X-Record-Count"] = items.Count().ToString();
            return Ok(items);
        }
        catch (Exception ex)
        {
            Log.Error(ex.Message, ex);
            return StatusCode(500, new { message = "Unable to get the data" });
        }
    }
}
