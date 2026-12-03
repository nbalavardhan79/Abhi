using HIMS.Server.Data;
using HIMS.Server.Data.HelperClass;
using HIMS.Server.Models;
using HIMS.Server.Models.Requests;
using log4net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HIMS.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdvanceandFinalBillController : Controller
    {
        private static readonly ILog Log = LogManager.GetLogger(typeof(AdvanceandFinalBillController));
        private readonly VLSHMSContext context;
        private readonly IRepository repository;

        private static string NowTimeString() => DateTime.Now.ToString("HH:mm");

        public AdvanceandFinalBillController()
        {
            var options = new DbContextOptionsBuilder<VLSHMSContext>()
                .UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection"))
                .Options;

            context = new VLSHMSContext(options);
            repository = new GenericRepository(context);
        }

        [HttpGet("ReceiptType")]
        public async Task<IActionResult> GetReceiptTypeList(string? type)
        {
            try
            {
                var query =
                    from G in repository.GetQuery<Category>().AsNoTracking()
                    where G.IsActive == true && G.CategoryGroup != null && G.CategoryGroup.ToLower() == "receipttype"
                    && (type == null || (type == "IP" && (G.CategoryCode != "OPS" && G.CategoryCode != "EMS")))
                    select new
                    {
                        id = G.Id,
                        name = G.CategoryName,
                        code = G.CategoryCode
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the Receipt Type List." });
            }
        }
        [HttpGet("AuthorizedBy")]
        public async Task<IActionResult> GetAuthorizedByList()
        {
            try
            {
                var query =
                    from G in repository.GetQuery<Category>().AsNoTracking()
                    where G.IsActive == true && G.CategoryGroup != null && G.CategoryGroup.ToLower() == "authorizedby"
                    select new
                    {
                        id = G.Id,
                        name = G.CategoryName
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the Authorized By List." });
            }
        }

        [HttpGet("PatientCategory")]
        public async Task<IActionResult> GetPatientCategoryList()
        {
            try
            {
                var query =
                    from PC in repository.GetQuery<PatCat>().AsNoTracking()
                    select new
                    {
                        id = PC.Id,
                        name = PC.PCNAME
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the Blood Group List." });
            }
        }

        [HttpGet("UPITypes")]
        public async Task<IActionResult> GetUPITypesList()
        {
            try
            {
                var query =
                    from G in repository.GetQuery<Category>().AsNoTracking()
                    where G.IsActive == true && G.CategoryGroup != null && G.CategoryGroup.ToLower() == "upitype"
                    select new
                    {
                        id = G.Id,
                        name = G.CategoryName
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the UPIType List." });
            }
        }

        [HttpGet("Paymodes")]
        public async Task<IActionResult> GetPaymodesList()
        {
            try
            {
                var query =
                    from G in repository.GetQuery<Category>().AsNoTracking()
                    where G.IsActive == true && G.CategoryGroup != null && G.CategoryGroup.ToLower() == "paymode"
                    select new
                    {
                        id = G.Id,
                        name = G.CategoryName
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the Paymodes List." });
            }
        }

        [HttpGet("BillTypes")]
        public async Task<IActionResult> GetBillTypesList()
        {
            try
            {
                var query =
                    from G in repository.GetQuery<Category>().AsNoTracking()
                    where G.IsActive == true && G.CategoryGroup != null && G.CategoryGroup.ToLower() == "billtype"
                    select new
                    {
                        id = G.Id,
                        name = G.CategoryName,
                        code = G.CategoryName == "Cash" ? "C" : (G.CategoryName == "Credit" ? "R" : G.CategoryName)
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the OPType List." });
            }
        }

        [HttpGet("IPPatientsList")]
        public async Task<IActionResult> GetIPPatientsList()
        {
            try
            {

                var opQuery = repository.GetQuery<InPat>()
                    .Where(ip =>
                    (ip.IP_DIS == "N")
                    ).AsNoTracking();

                var query =
                    from patient in opQuery
                      .OrderByDescending(x => x.IP_DOA)
                    .ThenByDescending(x => x.IP_NO)
                    .Take(100)
                    select new
                    {
                        ipNo = patient.IP_NO,
                        umrNo = patient.UMR_NO,
                        phone = patient.IP_TELPH,
                        name = patient.IP_NAME,
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the IP Patients List." });
            }
        }

        [HttpGet("IPAdvanceHistory")]
        public async Task<IActionResult> GetIPAdvanceHistory([FromQuery] string? ipNo)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(ipNo) || ipNo.Trim().Length < 3)
                    return Ok(new List<object>());

                var term = ipNo.Trim().ToLower();

                var lbQuery = repository.GetQuery<FeeRept>()
                    .Where(fr => fr.PAT_NO == term && fr.PAT_TYPE == "I")
                    .AsNoTracking();

                var query =
                    from fr in lbQuery
                    select new
                    {
                        id = fr.Id,
                        ipNo = fr.PAT_NO,
                        billno = fr.REPT_NO,
                        billdate = fr.REPT_DT.HasValue ? fr.REPT_DT.Value.ToString("dd/MM/yyyy HH:mm") : "",
                        amount = fr.REPT_AMT,
                    };
                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the OP Patients List." });
            }
        }


        [HttpGet("IPPatientsListByIPNO")]
        public async Task<IActionResult> GetIPPatientsListByIPNO([FromQuery] string? search)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(search) || search.Trim().Length < 3)
                    return Ok(new List<object>());

                var term = search.Trim().ToLower();

                var opQuery = repository.GetQuery<InPat>()
                    .Where(ip =>
                    (ip.IP_NO == term)
                    )
                    .AsNoTracking();
                var query =
                    from patient in opQuery
                    join pr in repository.GetQuery<PatReg>().AsNoTracking() on patient.UMR_NO equals pr.UMR_NO
                    join G in repository.GetQuery<GenderMaster>() on patient.IP_SEX equals G.GenderShortName
                    join W in repository.GetQuery<SerMast>().AsNoTracking() on patient.IP_WARD equals W.SER_CODE
                    join doc in repository.GetQuery<SerMast>().AsNoTracking() on patient.IP_CONDOC equals doc.SER_CODE into docGroup
                    from doclist in docGroup.DefaultIfEmpty()
                    join dept in repository.GetQuery<DeptMast>().AsNoTracking() on patient.IP_DEPT equals dept.D_CODE into deptGroup
                    from deptlist in deptGroup.DefaultIfEmpty()
                    join comp in repository.GetQuery<EmpComp>() on patient.COMP_REF equals comp.ECCODE into cNames
                    from C in cNames.DefaultIfEmpty()
                    join zonal in repository.GetQuery<ZonalInf>() on pr.COMP_ID equals zonal.Z_CODE into zNames
                    from Z in zNames.DefaultIfEmpty()
                    from lm in (
                        from lmast in repository.GetQuery<LbMast>()
                        where lmast.PAT_NO == patient.IP_NO && lmast.PAT_TYPE == "I"
                        select lmast
                    ).DefaultIfEmpty()
                    select new
                    {
                        ipNo = patient.IP_NO,
                        opNo = "",
                        umrNo = patient.UMR_NO,
                        phone = patient.IP_TELPH,
                        prefix = pr.PR_PREFIX,
                        name = pr.PR_NAME,
                        age = patient.IP_AGE,
                        ageY = patient.AGE_YEARS ?? patient.IP_AGE,
                        ageM = patient.AGE_YEARS == null ? 0 : patient.AGE_MONTHS,
                        ageD = patient.AGE_YEARS == null ? 0 : patient.AGE_DAYS,
                        condoc = doclist == null ? null : doclist.SER_NAME,
                        gender = G.GenderName,
                        company = C == null ? null : C.ECNAME,
                        category = C == null ? null : C.ECCAT,
                        patcat = patient.IP_PATCAT,
                        patcrf = patient.PAT_CRF,
                        serrate = C == null ? null : C.SERRATE,
                        compRef = patient.COMP_REF,
                        paymode = pr.PAY_MODE,
                        dept = deptlist == null ? null : deptlist.D_NAME,
                        label = patient.IP_NO + " , " + patient.UMR_NO + " , " + patient.IP_TELPH + " , " + pr.PR_PREFIX + " " + pr.PR_NAME,
                        zname = Z.Z_NAME,
                        zadd1 = Z.Z_ADD1,
                        zadd2 = Z.Z_ADD2 ?? "",
                        zadd3 = Z.Z_ADD3 ?? "",
                        zadd4 = Z.Z_ADD4 ?? "",
                        LabCount = lm == null ? 0 : 1,
                        ward = W.SER_NAME,
                        wardtype = W.SER_TYPE,
                        bed = patient.BED_NO,
                        doa = patient.IP_DOA.HasValue ? patient.IP_DOA.Value.ToString("dd-MM-yyyy") : null,
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the IP Patients List." });
            }
        }

        [HttpGet("IPPatientsListbySearch")]
        public async Task<IActionResult> GetIPPatientsListbySearch([FromQuery] string? search)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(search) || search.Trim().Length < 3)
                    return Ok(new List<object>());

                var term = search.Trim();

                var opQuery = repository.GetQuery<InPat>()
                    .Where(ip =>
                        ip.IP_DIS == "N" &&
                        (
                            (ip.IP_NO    != null && ip.IP_NO.StartsWith(term))   ||
                            (ip.UMR_NO   != null && ip.UMR_NO.StartsWith(term))  ||
                            (ip.IP_TELPH != null && ip.IP_TELPH.StartsWith(term))||
                            (ip.IP_NAME  != null && ip.IP_NAME.StartsWith(term))
                        ))
                    .OrderByDescending(ip => ip.IP_DOA)
                    .Take(30)
                    .AsNoTracking();

                var query =
                    from patient in opQuery
                    join pr   in repository.GetQuery<PatReg>().AsNoTracking()   on patient.UMR_NO    equals pr.UMR_NO
                    join G    in repository.GetQuery<GenderMaster>()             on patient.IP_SEX    equals G.GenderShortName
                    join W    in repository.GetQuery<SerMast>().AsNoTracking()   on patient.IP_WARD   equals W.SER_CODE
                    join doc  in repository.GetQuery<SerMast>().AsNoTracking()   on patient.IP_CONDOC equals doc.SER_CODE  into docGroup
                    from doclist  in docGroup.DefaultIfEmpty()
                    join dept in repository.GetQuery<DeptMast>().AsNoTracking()  on patient.IP_DEPT   equals dept.D_CODE   into deptGroup
                    from deptlist in deptGroup.DefaultIfEmpty()
                    join comp in repository.GetQuery<EmpComp>()                  on patient.COMP_REF  equals comp.ECCODE   into cNames
                    from C in cNames.DefaultIfEmpty()
                    join zonal in repository.GetQuery<ZonalInf>()                on pr.COMP_ID        equals zonal.Z_CODE  into zNames
                    from Z in zNames.DefaultIfEmpty()
                    from lm in (
                        from lmast in repository.GetQuery<LbMast>()
                        where lmast.PAT_NO == patient.IP_NO && lmast.PAT_TYPE == "I"
                        select lmast
                    ).DefaultIfEmpty()
                    select new
                    {
                        ipNo     = patient.IP_NO,
                        opNo     = "",
                        umrNo    = patient.UMR_NO,
                        phone    = patient.IP_TELPH,
                        prefix   = pr.PR_PREFIX,
                        name     = pr.PR_NAME,
                        age      = patient.IP_AGE,
                        ageY     = patient.AGE_YEARS ?? patient.IP_AGE,
                        ageM     = patient.AGE_YEARS == null ? 0 : patient.AGE_MONTHS,
                        ageD     = patient.AGE_YEARS == null ? 0 : patient.AGE_DAYS,
                        condoc   = doclist  == null ? null : doclist.SER_NAME,
                        gender   = G.GenderName,
                        company  = C        == null ? null : C.ECNAME,
                        category = C        == null ? null : C.ECCAT,
                        patcat   = patient.IP_PATCAT,
                        patcrf   = patient.PAT_CRF,
                        serrate  = C        == null ? null : C.SERRATE,
                        compRef  = patient.COMP_REF,
                        paymode  = pr.PAY_MODE,
                        dept     = deptlist == null ? null : deptlist.D_NAME,
                        label    = patient.IP_NO + " , " + patient.UMR_NO + " , " + patient.IP_TELPH + " , " + pr.PR_PREFIX + " " + pr.PR_NAME,
                        zname    = Z.Z_NAME,
                        zadd1    = Z.Z_ADD1,
                        zadd2    = Z.Z_ADD2 ?? "",
                        zadd3    = Z.Z_ADD3 ?? "",
                        zadd4    = Z.Z_ADD4 ?? "",
                        LabCount = lm == null ? 0 : 1,
                        ward     = W.SER_NAME,
                        wardtype = W.SER_TYPE,
                        bed      = patient.BED_NO,
                        doa      = patient.IP_DOA.HasValue ? patient.IP_DOA.Value.ToString("dd-MM-yyyy") : null,
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to search IP Patients." });
            }
        }

        [HttpGet("GenerateLabBillingNumber/{type}")]
        public async Task<IActionResult> GenerateLabBillingNumberAsync(string type)
        {
            try
            {
                var userId = HttpContext.Session.GetString("UserId");
                var lbopResult = await new SequenceNumberGeneration().GenerateSequenceNumberAsync(type, userId);//OPBilling

                if (!lbopResult.Success)
                {
                    return Ok(new
                    {
                        lbopNo = "IC" + DateTime.Now.ToShortDateString(),
                        warning = lbopResult.Warning
                    });
                }

                return Ok(new
                {
                    lbopNo = "IC" + DateTime.Now.ToShortDateString(), //lbopResult.Number,
                    warning = lbopResult.Warning
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }



        [HttpPost("AdvBilingSave")]
        public async Task<IActionResult> AdvBilingSave([FromBody] SaveOpBillingRequest request)
        {
            try
            {
                if (request == null)
                    return BadRequest(new { message = "Invalid request." });


                var upiAmount = request.OP_UPI ?? 0;
                if (upiAmount > 0)
                {
                    if (string.IsNullOrWhiteSpace(request.UPI_TYPE))
                        return BadRequest(new { message = "UPI type is required when UPI amount is entered." });
                    if (string.IsNullOrWhiteSpace(request.UPI_TRANSACTION_NO))
                        return BadRequest(new { message = "Transaction No is required when UPI amount is entered." });
                }
                var distinctReptTypes = request.Lines.Select(x => x.reptType).Distinct();
                if (distinctReptTypes.Count() > 1)
                    request.REPT_TYPE = "ALL";

                //var creditAmount = request.CREDIT_AMT ?? 0;
                //var isCreditBill = IsCreditBillType(request.BILL_TYPE) || creditAmount > 0;

                var cardAmount = (request.RECD_CARD ?? 0) + (request.OP_UPI ?? 0);
                if (cardAmount > 0 && string.IsNullOrWhiteSpace(request.UPI_TRANSACTION_NO))
                    return BadRequest(new { message = "Transaction No is required when Card amount is entered." });

                var ipno = request.IP_NO.Trim();
                var umrNo = request.UMR_NO.Trim();

                var inPat = await repository.GetQuery<InPat>()
                    .AsNoTracking()
                    .Where(x => x.IP_NO == ipno)
                    .Select(x => new BillingSnapshot
                    {
                        IP_NO = x.IP_NO,
                        UMR_NO = x.UMR_NO,
                        OP_PREFIX = x.IP_PREFIX,
                        OP_NAME = x.IP_NAME,
                        OP_SEX = x.IP_SEX,
                        OP_AGE = x.IP_AGE,
                        OP_DMY = x.IP_DMY,
                        AGE_YEARS = x.AGE_YEARS,
                        AGE_MONTHS = x.AGE_MONTHS,
                        AGE_DAYS = x.AGE_DAYS,
                        OP_PATCAT = x.IP_PATCAT,
                        OP_DEPT = x.IP_DEPT,
                        OP_CONDOC = x.IP_CONDOC,
                        OP_REFDOC = x.IP_REFDOC,
                        COMP_REF = x.COMP_REF,
                        SER_RATE = x.SER_RATE,
                    })
                    .FirstOrDefaultAsync();

                if (inPat == null)
                    return BadRequest(new { message = "IP patient record not found." });

                if (!string.Equals(inPat.UMR_NO?.Trim(), umrNo, StringComparison.OrdinalIgnoreCase))
                    return BadRequest(new { message = "IP No does not match the selected UMR No." });

                var patReg = await repository.GetQuery<PatReg>()
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.UMR_NO == request.UMR_NO);

                var now = DateTime.Now;
                var lbNo = request.LB_NO;
                if (string.IsNullOrWhiteSpace(lbNo))
                    return StatusCode(500, new { message = "Unable to generate bill number." });

                // var grossAmount = request.GROSS_AMOUNT ?? request.Lines.Sum(x => x.T_AMT ?? 0);
                //var discountAmount = request.DISCOUNT_AMOUNT ?? request.Lines.Sum(x => x.DISC_A ?? 0);
                //var netAmount = request.NET_AMOUNT ?? Math.Max(0, grossAmount - discountAmount);
                var cashAmount = request.RECD_CASH ?? 0;
                //var cardAmount = request.RECD_CARD ?? 0;

                var receivedAmount = cashAmount + cardAmount + upiAmount;

                //var dueAmount = netAmount - receivedAmount;

                var patCrf = string.IsNullOrEmpty(request.PAT_CRF) ?  (string.Equals(request.BILL_TYPE, "Cash", StringComparison.OrdinalIgnoreCase) ? "R" : string.Equals(request.BILL_TYPE, "Credit", StringComparison.OrdinalIgnoreCase) ? "C" : "R") : request.PAT_CRF;
                var paymentMode = request.PAY_MODE ?? "Cash";
                var patientName = BuildPatientName(patReg?.PR_PREFIX, inPat.OP_PREFIX, inPat.OP_NAME, patReg?.PR_NAME);


                var feeRept = new FeeRept
                {
                    REPT_NO = lbNo,//
                    REPT_DT = now,
                    TRN_TYPE = "R",
                    REPT_TYPE = "ADV",
                    UMR_NO = request.UMR_NO,
                    PAT_NO = request.IP_NO,
                    //OP_ON = request.OP_NO,
                    PAT_NAME = patientName,
                    PAT_SEX = inPat.OP_SEX,
                    PAT_AGE = inPat.OP_AGE?.ToString(),
                    PAT_DMY = inPat.OP_DMY,
                    PAT_CAT = request.PAT_CAT ?? inPat.OP_PATCAT,
                    PAT_TYPE = "I",
                    PAT_CRF = patCrf,
                    PAT_DEPT = inPat.OP_DEPT,
                    CON_CODE = inPat.OP_CONDOC,
                    REF_DOC = inPat.OP_REFDOC ?? inPat.OP_CONDOC,
                    COMP_REF = request.COMP_REF ?? inPat.COMP_REF,
                    SER_RATE = request.SER_RATE ?? inPat.SER_RATE,
                    CAT_CODE = request.SER_RATE ?? inPat.SER_RATE,
                    FEE_FOR = "Hos Advance Fee",
                    TO_WHOM = "Hos",
                    REPT_AMT = request.GROSS_AMOUNT,
                    TOT_AMT = request.GROSS_AMOUNT,
                    RECD_CASH = cashAmount,
                    RECD_CARD = cardAmount,
                    UPI = request.UPI_TYPE,
                    PAY_MODE = paymentMode,
                    BANK_NAME = request.BANK_NAME,
                    CHQ_NO = request.UPI_TRANSACTION_NO,
                    AUT_BY = request.AUTHORIZED_BY,
                    GROUP_BY = "IP_COLL",
                    REPT_CAT = "ADV",
                    DUE_REPT = "N",
                    FR_DAY = now.Day,
                    FR_MON = now.Month,
                    FR_YEAR = now.Year,
                    HOS_ID = request.COMP_ID,
                    G_MODE = request.G_MODE,
                    USER_ID = request.USER_ID,
                    USER_GS = request.USER_GS,
                    T_DT = now.ToString("dd/MM/yyyy"),
                    T_TIME = NowTimeString(),
                    NAR_REM = "",
                    createdon = now,

                };

                repository.Add(feeRept);

                await context.SaveChangesAsync();

                var seqExists = repository.Find<SequenceGenerator>(x => x.ReceiptType == "IPBilling").FirstOrDefault() ?? throw new Exception("Sequence not found");

                if (seqExists != null)
                {
                    string? format = new SequenceNumberGeneration().GetSequenceFormat(seqExists);

                    seqExists.LastSeqNumber = new SequenceNumberGeneration().ExtractSequenceNumber(lbNo, format);
                    seqExists.LastSeqNoCreatedOn = DateTime.Now;
                    repository.Update(seqExists);
                }
                await context.SaveChangesAsync();

                return Ok(new
                {
                    message = "IP billing saved successfully.",
                    lbNo,
                    reptNo = lbNo,
                });
            }
            catch (Exception ex)
            {
                Log.Error("Unable to save IP billing.", ex);
                return StatusCode(500, new { message = $"Unable to save IP billing. {ex.Message}" });
            }
        }

        private sealed class BillingSnapshot
        {
            public string? OP_NO { get; set; }
            public string? IP_NO { get; set; }
            public string? UMR_NO { get; set; }
            public string? OP_PREFIX { get; set; }
            public string? OP_NAME { get; set; }
            public string? OP_SEX { get; set; }
            public int? OP_AGE { get; set; }
            public string? OP_DMY { get; set; }
            public int? AGE_YEARS { get; set; }
            public int? AGE_MONTHS { get; set; }
            public int? AGE_DAYS { get; set; }
            public string? OP_PATCAT { get; set; }
            public string? OP_DEPT { get; set; }
            public string? OP_CONDOC { get; set; }
            public string? OP_REFDOC { get; set; }
            public string? COMP_REF { get; set; }
            public string? SER_RATE { get; set; }
        }

        private sealed class TestMastSnapshot
        {
            public string? T_CODE { get; set; }
            public string? T_NAME { get; set; }
            public string? SER_CAT { get; set; }
            public string? SER_TYPE { get; set; }
            public string? IOS_LAB { get; set; }
            public string? DL_CODE { get; set; }
            public string? T_SPECIMEN { get; set; }
        }

        private async Task<string> AllocateLbNoAsync(string? receiptType)
        {

            var userId = HttpContext.Session.GetString("UserId");
            var lbopResult = await new SequenceNumberGeneration().GenerateSequenceNumberAsync("OPBilling", userId);

            if (lbopResult.Success)
            {
                return lbopResult.Number;
            }
            else
            {
                return "0";
            }
        }

        private static bool IsCreditBillType(string? billType)
            => !string.IsNullOrWhiteSpace(billType)
               && billType.Contains("credit", StringComparison.OrdinalIgnoreCase);

        private static string? BuildPatientName(string? regPrefix, string? opPrefix, string? opName, string? regName)
        {
            var prefix = !string.IsNullOrWhiteSpace(opPrefix) ? opPrefix : regPrefix;
            var name = !string.IsNullOrWhiteSpace(opName) ? opName : regName;
            if (string.IsNullOrWhiteSpace(name))
                return null;
            return string.IsNullOrWhiteSpace(prefix) ? name : $"{prefix} {name}".Trim();
        }

    }
}
