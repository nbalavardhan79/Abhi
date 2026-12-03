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
    public class MasterDataController : Controller
    {
        private static readonly ILog Log = LogManager.GetLogger(typeof(MenuManagementController));
        private readonly VLSHMSContext context;
        private readonly IRepository repository;

        public MasterDataController()
        {
            var options = new DbContextOptionsBuilder<VLSHMSContext>()
           .UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection"))
           .Options;

            context = new VLSHMSContext(options);
            repository = new GenericRepository(context);
        }

        [HttpGet("GenderList")]
        public async Task<IActionResult> GetGenderList()
        {
            try
            {
                var query =
                    from G in repository.GetQuery<GenderMaster>().AsNoTracking()
                    where G.IsActive == true
                    select new
                    {
                        id = G.Id,
                        name = G.GenderName,
                        code = G.GenderShortName
                    };

                var items = await query.ToListAsync();
                return Ok(items);
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return StatusCode(500, new { message = "Unable to get the Gender List." });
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
        [HttpGet("OPTypes")]
        public async Task<IActionResult> GetOPTypesList()
        {
            try
            {
                var query =
                    from G in repository.GetQuery<Category>().AsNoTracking()
                    where G.IsActive == true && G.CategoryGroup != null && G.CategoryGroup.ToLower() == "optype"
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
                return StatusCode(500, new { message = "Unable to get the OPType List." });
            }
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

        [HttpGet("BloodGroups")]
        public async Task<IActionResult> GetBloodGroupsList()
        {
            try
            {
                var query =
                    from G in repository.GetQuery<Category>().AsNoTracking()
                    where G.IsActive == true && G.CategoryGroup != null && G.CategoryGroup.ToLower() == "blood group"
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
                return StatusCode(500, new { message = "Unable to get the Blood Group List." });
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
        [HttpGet("ReferalDoctors")]
        public async Task<IActionResult> GetReferalDoctorsList()
        {
            try
            {
                var query =
                    from PC in repository.GetQuery<ReferralMaster>().AsNoTracking()
                    select new
                    {
                        id = PC.id,
                        name = PC.RD_NAME,
                        code = PC.RD_CODE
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

        [HttpGet("Companylist")]
        public async Task<IActionResult> GetCompanyList()
        {
            try
            {
                var query =
                    from EC in repository.GetQuery<EmpComp>().AsNoTracking()
                    select new
                    {
                        id = EC.Id,
                        name = EC.ECNAME,
                        code = EC.ECCODE,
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

        [HttpGet("DepartmentList")]
        public async Task<IActionResult> GetDepartmentList()
        {
            try
            {
                var query =
                    from DeptMast in repository.GetQuery<DeptMast>().AsNoTracking()
                    select new
                    {
                        id = DeptMast.id,
                        name = DeptMast.D_NAME,
                        code = DeptMast.D_CODE,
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

        [HttpGet("HospitalsList")]
        public async Task<IActionResult> GetHospitalsList()
        {
            try
            {
                var query =
                    from zone in repository.GetQuery<ZonalInf>().AsNoTracking()
                    select new
                    {
                        id = zone.id,
                        name = zone.Z_NAME,
                        code = zone.Z_CODE,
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

        [HttpGet("PatientlistGridFiltersMapping")]
        public async Task<IActionResult> GetPatientlistGridFiltersMapping([FromQuery] string GridType)
        {
            try
            {
                List<PatientlistGridFiltersMapping> patientlistGridFiltersMapping = new List<PatientlistGridFiltersMapping>();
                if (GridType == new GridType().OnBedPatientList)
                {
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.OPType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Gender, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Paymode, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.BillType, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.UPIType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.PatientCategory, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ReferalDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Company, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Department, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ConsultingDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ward, FilterValue = true });
                }
                else if (GridType == new GridType().InpatientList)
                {
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.OPType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Gender, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Paymode, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.BillType, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.UPIType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.PatientCategory, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ReferalDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Company, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Department, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ConsultingDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ward, FilterValue = true });
                }
                else if (GridType == new GridType().OutpatientList)
                {
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.OPType, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Gender, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Paymode, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.BillType, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.UPIType, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.PatientCategory, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ReferalDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Company, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Department, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ConsultingDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ward, FilterValue = false });
                }
                else if (GridType == new GridType().packagePatientList)
                {
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.OPType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Gender, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Paymode, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.BillType, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.UPIType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.PatientCategory, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ReferalDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Company, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Department, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ConsultingDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ward, FilterValue = true });
                }
                else if (GridType == new GridType().RegistrationList)
                {
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.OPType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Gender, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Paymode, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.BillType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.UPIType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.PatientCategory, FilterValue = false});
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ReferalDoctor, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Company, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Department, FilterValue = false});
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ConsultingDoctor, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ward, FilterValue = false });
                }
                else if (GridType == new GridType().DischargeBillings)
                {
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.OPType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Gender, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Paymode, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.BillType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.UPIType, FilterValue = false });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.PatientCategory, FilterValue = true});
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ReferalDoctor, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Company, FilterValue = true });
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.Department, FilterValue = true});
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ConsultingDoctor, FilterValue = true});
                    patientlistGridFiltersMapping.Add(new PatientlistGridFiltersMapping { FilterName = filterNames.ward, FilterValue = true });
                }

                return  (Ok(patientlistGridFiltersMapping));
            }
            catch (Exception ex)
            {
                Log.Error(ex.Message, ex);
                return (StatusCode(500, new { message = "Unable to get the Blood Group List." }));
            }
        }
    }

    public class PatientlistGridFiltersMapping
    {
            public string? FilterName { get; set; }
        public bool FilterValue { get; set; }
    }

    public class filterNames
    {
        public const string OPType = "optype";
        public const string Gender = "gender";
        public const string Paymode = "paymode";
        public const string BillType = "billtype";
        public const string UPIType = "upi";
        public const string BloodGroup = "BloodGroup";
        public const string PatientCategory = "patientcategory";
        public const string ReferalDoctor = "referalinfo";
        public const string Company = "company";
        public const string Department = "department";
        public const string ConsultingDoctor = "doctorinfo";
        public const string ward = "wardinfo";
        public const string hospital = "hospitalinfo";

    }

    public class GridType
    {
        public  string OnBedPatientList = "OnBedPatients";
        public  string InpatientList = "InPatients";
        public  string OutpatientList = "OutPatients";
        public  string packagePatientList = "PackagePatients";
        public  string RegistrationList = "Registration";
        public  string DischargeBillings = "DischargeBill";
    }
}
