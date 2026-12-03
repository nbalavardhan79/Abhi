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

    public class PackagePatientController : Controller
    {
        private static readonly ILog Log = LogManager.GetLogger(typeof(PackagePatientController));
        private readonly VLSHMSContext context;
        private readonly IRepository repository;
        private GlobalSearchParams globalSearch = new GlobalSearchParams();

        public PackagePatientController()
        {
            var options = new DbContextOptionsBuilder<VLSHMSContext>()
           .UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection"))
           .Options;

            context = new VLSHMSContext(options);
            repository = new GenericRepository(context);
        }

        [HttpGet("PackagePatientsList")]
        public async Task<IActionResult> GetPackagePatientsList([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            try
            {
                var sDate = startDate?.Date;
                var eDate = endDate?.Date;
                var packQuery = repository.GetQuery<InPat>()
                    .Where(IP => ((IP.PKG_YN ?? string.Empty).ToLower() == "yes"))
                    .AsNoTracking();

                if (sDate.HasValue)
                {
                    packQuery = packQuery.Where(op => op.IP_DOA >= sDate.Value);
                }

                if (eDate.HasValue)
                {
                    packQuery = packQuery.Where(op => op.IP_DOA <= eDate.Value);
                }
                var query =
                    from IP in packQuery
                    join sm in repository.GetQuery<SerMast>() on IP.IP_CONDOC equals sm.SER_CODE into sd
                    from r in sd.DefaultIfEmpty()
                    join P in repository.GetQuery<Packages>() on IP.PKG_NAME equals P.PCODE into pkg
                    from PKG in pkg.DefaultIfEmpty()
                    join ward in repository.GetQuery<SerMast>() on IP.IP_WARD equals ward.SER_CODE into wNames
                    from W in wNames.DefaultIfEmpty()
                    join Dept in repository.GetQuery<DeptMast>() on IP.IP_DEPT equals Dept.D_CODE into dept
                    from d in dept.DefaultIfEmpty()
                    join pat in repository.GetQuery<PatReg>() on IP.UMR_NO equals pat.UMR_NO into patNames
                    from PAT in patNames.DefaultIfEmpty()
                    join gender in repository.GetQuery<GenderMaster>() on IP.IP_SEX equals gender.GenderShortName into genderNames
                    from G in genderNames.DefaultIfEmpty()
                    
                    select new
                    {
                        id = IP.Id,
                        bedNo = IP.BED_NO,
                        preFix = IP.IP_PREFIX,
                        name = IP.IP_NAME,
                        gender = G.GenderName ?? IP.IP_SEX,
                        age = PAT.PR_DOB.HasValue ? PAT.PR_DOB.Value.TotalYears() : IP.IP_AGE ?? 0,
                        dob = PAT.PR_DOB ?? IP.IP_DOB,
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
                        wardName = W.SER_NAME,
                        pkgName = PKG.PNAME,
                        pkgCode = IP.PKG_NAME,
                        pkgCat = IP.PKG_CAT,
                        pkgSCode = IP.PKG_CODE,
                        pkgFDt = IP.pkg_frdt,
                        pkgTDt = IP.pkg_todt,
                        pkgAmount = IP.PKG_AMT,
                        pkgHAmount = IP.PKG_HOSPAMT,
                        pkgLAmount = IP.PKG_LABAMT,
                        pkgPhAmount = IP.PKG_PHAAMT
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
        [HttpGet("FilteredPackagePatientsList")]
        public async Task<IActionResult> GetFilteredPackagePatientsList([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate, [FromQuery] string? genderlist, [FromQuery] string? refdoclist, [FromQuery] string? doclist, [FromQuery] string? paymodelist, [FromQuery] string? billtypelist, [FromQuery] string? optypelist, [FromQuery] string? empComplist, [FromQuery] string? wordlist, [FromQuery] string? patcatlist, [FromQuery] string? deptlist, [FromQuery] int? fromAge, [FromQuery] int? toAge)
        {
            try
            {
                var sDate = startDate?.Date;
                var eDate = endDate?.Date;
                var genderFilter = PatientListFilterCode.NormalizeFilterParam(genderlist);
                var companyFilter = PatientListFilterCode.NormalizeFilterParam(empComplist);
                var payModeFilter = PatientListFilterCode.NormalizeFilterParam(paymodelist);
                var billtypelistFilter = PatientListFilterCode.NormalizeFilterParam(billtypelist);
                var optypelistFilter = PatientListFilterCode.NormalizeFilterParam(optypelist);
                var patcatlistFilter = PatientListFilterCode.NormalizeFilterParam(patcatlist);
                var deptlistFilter = PatientListFilterCode.NormalizeFilterParam(deptlist);
                var doclistFilter = PatientListFilterCode.NormalizeFilterParam(doclist);
                var refdoclistFilter = PatientListFilterCode.NormalizeFilterParam(refdoclist);
                var wordlistFilter = PatientListFilterCode.NormalizeFilterParam(wordlist);
                var packQuery = repository.GetQuery<InPat>()
                    .Where(IP => ((IP.PKG_YN ?? string.Empty).ToLower() == "yes"))
                    .AsNoTracking();

                if (sDate.HasValue)
                {
                    packQuery = packQuery.Where(op => op.IP_DOA >= sDate.Value);
                }

                if (eDate.HasValue)
                {
                    packQuery = packQuery.Where(op => op.IP_DOA <= eDate.Value);
                }

                if (!string.IsNullOrWhiteSpace(genderFilter))
                {
                    packQuery = packQuery.Where(op => op.IP_SEX != null && genderFilter.Contains((op.IP_SEX ?? string.Empty).Trim().ToLower()));
                }

                if (!string.IsNullOrWhiteSpace(companyFilter))
                {
                    packQuery = packQuery.Where(op => op.COMP_REF != null && companyFilter.Contains((op.COMP_REF ?? string.Empty).Trim().ToLower()));
                }

                if (!string.IsNullOrWhiteSpace(billtypelist))
                {
                    packQuery = packQuery.Where(op => op.PAT_CRF != null && billtypelist.Contains((op.PAT_CRF ?? string.Empty).Trim().ToLower()));
                }
                if (!string.IsNullOrWhiteSpace(deptlist))
                {
                    packQuery = packQuery.Where(op => op.IP_DEPT != null && deptlist.Contains((op.IP_DEPT ?? string.Empty).Trim().ToLower()));
                }
                if (!string.IsNullOrWhiteSpace(patcatlist))
                {
                    packQuery = packQuery.Where(op => op.IP_PATCAT != null && patcatlist.Contains((op.IP_PATCAT ?? string.Empty).Trim().ToLower()));
                }
                if (!string.IsNullOrWhiteSpace(doclist))
                {
                    packQuery = packQuery.Where(op => op.IP_CONDOC != null && doclist.Contains((op.IP_CONDOC ?? string.Empty).Trim().ToLower()));
                }
                if (!string.IsNullOrWhiteSpace(refdoclistFilter))
                {
                    packQuery = packQuery.Where(op => op.IP_REFDOC != null && refdoclistFilter.Contains((op.IP_REFDOC ?? string.Empty).Trim().ToLower()));
                }

                if (!string.IsNullOrWhiteSpace(wordlistFilter))
                {
                    packQuery = packQuery.Where(op => op.IP_WARD != null && wordlistFilter.Contains((op.IP_WARD ?? string.Empty).Trim().ToLower()));
                }
                if (fromAge.HasValue)
                {
                    packQuery = packQuery.Where(op => op.IP_AGE.HasValue && op.IP_AGE.Value >= fromAge.Value);
                }
                if (toAge.HasValue)
                {
                    packQuery = packQuery.Where(op => op.IP_AGE.HasValue && op.IP_AGE.Value <= toAge.Value);
                }
                var query =
                    from IP in packQuery
                    join sm in repository.GetQuery<SerMast>() on IP.IP_CONDOC equals sm.SER_CODE into sd
                    from r in sd.DefaultIfEmpty()
                    join P in repository.GetQuery<Packages>() on IP.PKG_NAME equals P.PCODE into pkg
                    from PKG in pkg.DefaultIfEmpty()
                    join ward in repository.GetQuery<SerMast>() on IP.IP_WARD equals ward.SER_CODE into wNames
                    from W in wNames.DefaultIfEmpty()
                    join Dept in repository.GetQuery<DeptMast>() on IP.IP_DEPT equals Dept.D_CODE into dept
                    from d in dept.DefaultIfEmpty()
                    join pat in repository.GetQuery<PatReg>() on IP.UMR_NO equals pat.UMR_NO into patNames
                    from PAT in patNames.DefaultIfEmpty()
                    join gender in repository.GetQuery<GenderMaster>() on IP.IP_SEX equals gender.GenderShortName into genderNames
                    from G in genderNames.DefaultIfEmpty()
                    select new
                    {
                        id = IP.Id,
                        bedNo = IP.BED_NO,
                        preFix = IP.IP_PREFIX,
                        name = IP.IP_NAME,
                        gender = G.GenderName ?? IP.IP_SEX,
                        age = PAT.PR_DOB.HasValue ? PAT.PR_DOB.Value.TotalYears() : IP.IP_AGE ?? 0,
                        dob = PAT.PR_DOB ?? IP.IP_DOB,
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
                        wardName = W.SER_NAME,
                        pkgName = PKG.PNAME,
                        pkgCode = IP.PKG_NAME,
                        pkgCat = IP.PKG_CAT,
                        pkgSCode = IP.PKG_CODE,
                        pkgFDt = IP.pkg_frdt,
                        pkgTDt = IP.pkg_todt,
                        pkgAmount = IP.PKG_AMT,
                        pkgHAmount = IP.PKG_HOSPAMT,
                        pkgLAmount = IP.PKG_LABAMT,
                        pkgPhAmount = IP.PKG_PHAAMT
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
