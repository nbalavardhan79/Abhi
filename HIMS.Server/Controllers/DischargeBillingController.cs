using HIMS.Server.Data;
using HIMS.Server.Data.HelperClass;
using HIMS.Server.Models;
using log4net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HIMS.Server.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class DischargeBillingController : Controller
    {
        private static readonly ILog Log = LogManager.GetLogger(typeof(DischargeBillingController));
        private readonly VLSHMSContext context;
        private readonly IRepository repository;
        private GlobalSearchParams globalSearch = new GlobalSearchParams();

        public DischargeBillingController()
        {
            var options = new DbContextOptionsBuilder<VLSHMSContext>()
           .UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection"))
           .Options;

            context = new VLSHMSContext(options);
            repository = new GenericRepository(context);
        }
      
        [HttpGet("DischargeBillings")]
        public async Task<IActionResult> GetDischargeBillings([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            try
            {
                var sDate = startDate?.Date;
                var eDate = endDate?.Date;

                var dbQuery = repository.GetQuery<DbMast>().AsNoTracking();

                if (sDate.HasValue)
                {
                    dbQuery = dbQuery.Where(op => op.DB_DT >= sDate.Value);
                }

                if (eDate.HasValue)
                {
                    dbQuery = dbQuery.Where(op => op.DB_DT <= eDate.Value);
                }

                var query =
                    from db in dbQuery
                    join pr in repository.GetQuery<PatReg>() on db.UMR_NO equals pr.UMR_NO
                    join ec in repository.GetQuery<EmpComp>() on db.COMP_REF equals ec.ECCODE into ecom
                    from comp in ecom.DefaultIfEmpty()
                    select new
                    {
                        id = db.Id,
                        billNo = db.DB_NO,
                        billDate = db.DB_DT,
                        IPNo = db.IP_NO,
                        company = comp.ECNAME,
                        patCat = db.PAT_CAT,
                        hDays = db.NO_DAYS,
                        pname = pr.PR_PREFIX + " " + pr.PR_NAME,
                        umrNo = db.UMR_NO,
                        advAmount = db.ADV_RECD,
                        hospAmount = db.HOS_AMT,
                        phAmount = db.PHA_AMT,
                        labAmount = db.LAB_AMT,
                        balanceAmount = db.BAL_AMT,
                        totalAmount = db.TOT_AMT,
                        finalDBlling = db.FB_YN ?? "",
                    };

                var items = await query.ToListAsync();
                return Ok(items.Distinct().ToList());
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the user details ." });
            }
        }


        [HttpGet("FilteredDischargeBillings")]
        public async Task<IActionResult> GetFilteredDischargeBillings([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate, [FromQuery] string? genderlist , [FromQuery] string? refdoclist , [FromQuery] string? doclist , [FromQuery] string? paymodelist , [FromQuery] string? billtypelist , [FromQuery] string? optypelist , [FromQuery] string? empComplist , [FromQuery] string? wordlist , [FromQuery] string? patcatlist , [FromQuery] string? deptlist, [FromQuery] int? fromAge, [FromQuery] int? toAge)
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

                var dbQuery = repository.GetQuery<DbMast>().AsNoTracking();

                if (sDate.HasValue)
                {
                    dbQuery = dbQuery.Where(op => op.DB_DT >= sDate.Value);
                }

                if (eDate.HasValue)
                {
                    dbQuery = dbQuery.Where(op => op.DB_DT <= eDate.Value);
                }

                if (!string.IsNullOrWhiteSpace(companyFilter))
                {
                    dbQuery = dbQuery.Where(op => op.COMP_REF != null && companyFilter.Contains((op.COMP_REF ?? string.Empty).Trim().ToLower()));
                }

                if (!string.IsNullOrWhiteSpace(deptlistFilter))
                {
                    dbQuery = dbQuery.Where(op => op.PAT_DEPT != null && deptlistFilter.Contains((op.PAT_DEPT ?? string.Empty).Trim().ToLower()));
                }
                if (!string.IsNullOrWhiteSpace(patcatlistFilter))
                {
                    dbQuery = dbQuery.Where(op => op.PAT_CAT != null && patcatlistFilter.Contains((op.PAT_CAT ?? string.Empty).Trim().ToLower()));
                }

                if (!string.IsNullOrWhiteSpace(doclistFilter))
                {
                    dbQuery = dbQuery.Where(op => op.CON_CODE != null && doclistFilter.Contains((op.CON_CODE ?? string.Empty).Trim().ToLower()));
                }
                if (!string.IsNullOrWhiteSpace(refdoclistFilter))
                {
                    dbQuery = dbQuery.Where(op => op.REF_DOC != null && refdoclistFilter.Contains((op.REF_DOC ?? string.Empty).Trim().ToLower()));
                }
                if (!string.IsNullOrWhiteSpace(wordlistFilter))
                {
                    dbQuery = dbQuery.Where(op => op.DIS_WARD != null && wordlistFilter.Contains((op.DIS_WARD ?? string.Empty).Trim().ToLower()));
                }
                var query =
                    from db in dbQuery
                    join pr in repository.GetQuery<PatReg>() on db.UMR_NO equals pr.UMR_NO
                    join ec in repository.GetQuery<EmpComp>() on db.COMP_REF equals ec.ECCODE into ecom
                    from comp in ecom.DefaultIfEmpty()
                    where
                    (genderFilter == null || (pr.PR_SEX != null && genderFilter.Contains((pr.PR_SEX ?? string.Empty).ToLower())))
                    && (!fromAge.HasValue || (pr.PR_AGE.HasValue && pr.PR_AGE.Value >= fromAge.Value))
                    && (!toAge.HasValue || (pr.PR_AGE.HasValue && pr.PR_AGE.Value <= toAge.Value))
                    select new
                    {
                        id = db.Id,
                        billNo = db.DB_NO,
                        billDate = db.DB_DT,
                        IPNo = db.IP_NO,
                        company = comp.ECNAME,
                        patCat = db.PAT_CAT,
                        hDays = db.NO_DAYS,
                        pname = (pr.PR_PREFIX ?? "") + " " + (pr.PR_NAME ?? ""),
                        umrNo = db.UMR_NO,
                        advAmount = db.ADV_RECD,
                        hospAmount = db.HOS_AMT,
                        phAmount = db.PHA_AMT,
                        labAmount = db.LAB_AMT,
                        balanceAmount = db.BAL_AMT,
                        totalAmount = db.TOT_AMT,
                        finalDBlling = db.FB_YN ?? "",
                    };

                var items = await query.ToListAsync();
                return Ok(items.Distinct().ToList());
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the user details ." });
            }
        }
    }
}
