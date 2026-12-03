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

    public class OnBedPatientsController : Controller
    {
        private static readonly ILog Log = LogManager.GetLogger(typeof(OnBedPatientsController));
        private VLSHMSContext context;
        private IRepository repository;
        private GlobalSearchParams globalSearch = new GlobalSearchParams();

        public OnBedPatientsController()
        {
            context = null!;
            repository = null!;
            Setup();
        }

        public void Setup()
        {
            var options = new DbContextOptionsBuilder<VLSHMSContext>().UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection")).Options;
            context = new VLSHMSContext(options);
            repository = new GenericRepository(context);
        }

        public IActionResult Index()
        {
            return View();
        }


        [HttpGet("FloorTypeMasterList")]
        public async Task<IActionResult> GetFloorTypeMasterList()
        {
            try
            {
                var query =
                    from f in repository.GetQuery<FloorTypeMaster>().AsNoTracking()
                    where f.IsActive == true
                    orderby f.SeqNo, f.Id
                    select new
                    {
                        id = f.Id,
                        name = f.FloorNoOrdinal
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the Floor Types." });
            }
        }

        [HttpGet("WardNamesList")]
        public async Task<IActionResult> GetWardNamesList()
        {
            try
            {
                var query =
                    from W in repository.GetQuery<SerMast>().AsNoTracking()
                    where W.SER_CAT == "WRD"
                    select new
                    {
                        id = W.Id,
                        name = W.SER_NAME,
                        code = W.SER_CODE
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the Ward Names." });
            }
        }

        [HttpGet("DocNamesList")]
        public async Task<IActionResult> GetDocNamesList()
        {
            try
            {
                var query =
                    from D in repository.GetQuery<SerMast>().AsNoTracking()
                    join dept in repository.GetQuery<DeptMast>() on D.SER_DEPT equals dept.D_CODE
                    where D.SER_CAT == "DOC"
                    select new
                    {
                        id = D.Id,
                        name = D.SER_NAME + " (" + dept.D_NAME + ")",
                        code = D.SER_CODE
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the Doctor Names." });
            }
        }

        [HttpGet("OnBedPatientsList")]
        public async Task<IActionResult> GetOnBedPatientsList([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            try
            {
                var sDate = startDate?.Date;
                var eDate = endDate?.Date;
                
                var ipQuery = repository.GetQuery<InPat>().Where(IP => (IP.IP_DIS == "N" && IP.IP_OD == "O")).AsNoTracking();

                if (sDate.HasValue)
                {
                    ipQuery = ipQuery.Where(op => op.IP_DOA >= sDate.Value);
                }

                if (eDate.HasValue)
                {
                    ipQuery = ipQuery.Where(op => op.IP_DOA <= eDate.Value);
                }

                var query =
                    from IP in ipQuery
                    join sm in repository.GetQuery<SerMast>() on IP.PRES_DOC equals sm.SER_CODE into sd
                    from r in sd.DefaultIfEmpty()
                    join sm2 in repository.GetQuery<SerMast>() on IP.IP_CONDOC2 equals sm2.SER_CODE into sd2
                    from r2 in sd2.DefaultIfEmpty()
                    join ward in repository.GetQuery<SerMast>() on IP.PRES_WARD equals ward.SER_CODE into wNames
                    from W in wNames.DefaultIfEmpty()
                    join Dept in repository.GetQuery<DeptMast>() on IP.PRES_DEPT equals Dept.D_CODE into dept
                    from d in dept.DefaultIfEmpty()
                    join Dept1 in repository.GetQuery<DeptMast>() on IP.IP_DEPT2 equals Dept1.D_CODE into deptOne
                    from d1 in deptOne.DefaultIfEmpty()
                    join PAT in repository.GetQuery<PatReg>() on IP.UMR_NO equals PAT.UMR_NO
                    join G in repository.GetQuery<GenderMaster>() on IP.IP_SEX equals G.GenderShortName
                    select new
                    {
                        id = IP.Id,
                        bedNo = IP.PRES_BED,
                        preFix = IP.IP_PREFIX,
                        name = IP.IP_NAME,
                        gender = G.GenderName,
                        age = PAT.PR_DOB.HasValue ? PAT.PR_DOB.Value.TotalYears() : 0,
                        dob = PAT.PR_DOB,
                        ipNo = IP.IP_NO,
                        umrNo = IP.UMR_NO,
                        phoneno = IP.IP_TELPH,
                        doa = IP.IP_DOA,
                        doatime = IP.IP_TIME,
                        ipdays = DateTime.Now.Subtract(IP.IP_DOA ?? DateTime.Now).Days,
                        ipfgName = IP.IP_FGNAME,
                        docName = r.SER_NAME,
                        department = d.D_NAME,
                        doctor2Name = r2.SER_NAME,
                        department1 = d1.D_NAME,
                        floorNo = IP.PRES_FLOOR,
                        wardName = W.SER_NAME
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
      
        [HttpGet("FilteredOnBedPatientsList")]
        public async Task<IActionResult> GetFilteredOnBedPatientsList([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate, [FromQuery] string? genderlist , [FromQuery] string? refdoclist , [FromQuery] string? doclist , [FromQuery] string? paymodelist , [FromQuery] string? billtypelist , [FromQuery] string? optypelist , [FromQuery] string? empComplist , [FromQuery] string? wordlist , [FromQuery] string? patcatlist , [FromQuery] string? deptlist)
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


                var ipQuery = repository.GetQuery<InPat>().Where(IP => (IP.IP_DIS == "N" && IP.IP_OD == "O")).AsNoTracking();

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

                var query =
                    from IP in ipQuery
                    join sm in repository.GetQuery<SerMast>() on IP.IP_CONDOC equals sm.SER_CODE into sd
                    from r in sd.DefaultIfEmpty()
                    join ward in repository.GetQuery<SerMast>() on IP.IP_WARD equals ward.SER_CODE into wNames
                    from W in wNames.DefaultIfEmpty()
                    join Dept in repository.GetQuery<DeptMast>() on IP.IP_DEPT equals Dept.D_CODE into dept
                    from d in dept.DefaultIfEmpty()
                    join PAT in repository.GetQuery<PatReg>() on IP.UMR_NO equals PAT.UMR_NO
                    join G in repository.GetQuery<GenderMaster>() on IP.IP_SEX equals G.GenderShortName
                    select new
                    {
                        id = IP.Id,
                        bedNo = IP.BED_NO,
                        preFix = IP.IP_PREFIX,
                        name = IP.IP_NAME,
                        gender = G.GenderName,
                        age = PAT.PR_DOB.HasValue ? PAT.PR_DOB.Value.TotalYears() : 0,
                        dob = PAT.PR_DOB,
                        ipNo = IP.IP_NO,
                        umrNo = IP.UMR_NO,
                        phoneno = IP.IP_TELPH,
                        doa = IP.IP_DOA,
                        doatime = IP.IP_TIME,
                        ipdays = DateTime.Now.Subtract(IP.IP_DOA ?? DateTime.Now).Days,
                        ipfgName = IP.IP_FGNAME,
                        docName = r.SER_NAME,
                        department = d.D_NAME,
                        floorNo = IP.FLOOR_NO,
                        wardName = W.SER_NAME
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

public static class DateTimeExtensions
{
    public static int TotalYears(this DateTime dob)
    {
        var today = DateTime.Today;
        var age = today.Year - dob.Year;
        if (dob.Date > today.AddYears(-age)) age--;
        return age;
    }
}
