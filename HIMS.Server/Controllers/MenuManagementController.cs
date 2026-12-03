using HIMS.Server.Data;
using HIMS.Server.Data.HelperClass;
using HIMS.Server.Models;
using log4net;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace HIMS.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MenuManagementController : ControllerBase
{
    private static readonly ILog Log = LogManager.GetLogger(typeof(MenuManagementController));
    private readonly VLSHMSContext context;
    private readonly IRepository repository;

    public MenuManagementController()
    {
        var options = new DbContextOptionsBuilder<VLSHMSContext>()
            .UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection"))
            .Options;

        context = new VLSHMSContext(options);
        repository = new GenericRepository(context);
    }

    [HttpGet("GetAllMenu")]
    public async Task<IActionResult> GetAllMenu()
    {
        try
        {
            var menus = await repository.GetQuery<MenuManagementMaster>()
                .AsNoTracking()
                .OrderBy(x => x.MenuSeqNo)
                .ThenBy(x => x.Id)
                .ToListAsync();

            var menuLookup = menus.ToDictionary(x => x.Id);

            var items = menus.Select(menu =>
            {
                menuLookup.TryGetValue(menu.ParentId ?? 0, out var parentMenu);

                MenuManagementMaster? mainMenu = null;
                string? parentName = null;
                string? subParentName = null;
                int? mainMenuId = null;
                int? subMenuId = null;

                if (parentMenu is not null)
                {
                    if (parentMenu.ParentId.HasValue && menuLookup.TryGetValue(parentMenu.ParentId.Value, out var resolvedMainMenu))
                    {
                        mainMenu = resolvedMainMenu;
                        mainMenuId = resolvedMainMenu.Id;
                        subMenuId = parentMenu.Id;
                        parentName = resolvedMainMenu.MenuName;
                        subParentName = parentMenu.MenuName;
                    }
                    else
                    {
                        mainMenuId = parentMenu.Id;
                        parentName = parentMenu.MenuName;
                    }
                }
                else
                {
                    mainMenuId = menu.Id;
                }

                return new
                {
                    id = menu.Id,
                    menuname = menu.MenuName,
                    parentname = parentName,
                    subparentname = subParentName,
                    sno = menu.MenuSeqNo,
                    moduletype = menu.MenuModuleType,
                    columnno = menu.MenuColumnType,
                    url = menu.MenuUrl,
                    isactive = menu.IsActive,
                    parentid = menu.ParentId,
                    mainmenuid = mainMenuId,
                    submenuid = subMenuId,
                    globalmenuname = menu.GlobalMenuName,
                    menuiconstyle = menu.MenuIconStyle
                };
            });

            return Ok(items);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to retrieve menu items.", ex);
            return StatusCode(500, new { message = "Unable to retrieve menu items." });
        }
    }

    [HttpPost("AddMenuMaster")]
    public IActionResult AddMenu([FromBody] MenuManagementMaster? Menu)
    {
        if (Menu is null)
        {
            return BadRequest(new { message = "Menu is required." });
        }

        if (string.IsNullOrWhiteSpace(Menu.MenuName))
        {
            return BadRequest(new { message = "Menu Name is required." });
        }

        try
        {
            if (Menu.MenuSeqNo.HasValue)
            {
                var duplicateSequenceExists = repository.GetQuery<MenuManagementMaster>()
                    .AsNoTracking()
                    .Any(x => x.MenuSeqNo == Menu.MenuSeqNo && x.ParentId == Menu.ParentId);

                if (duplicateSequenceExists)
                {
                    return BadRequest(new { message = "Sequence No already exists. Please enter a unique Sequence No." });
                }
            }

            Menu.Id = 0;
            Menu.MenuName = NormalizeString(Menu.MenuName);
            Menu.MenuUrl = NormalizeString(Menu.MenuUrl);
            Menu.GlobalMenuName = NormalizeString(Menu.GlobalMenuName);
            Menu.MenuIconStyle = NormalizeString(Menu.MenuIconStyle);
            Menu.MenuColumnType = Menu.MenuColumnType;
            Menu.MenuModuleType = Menu.MenuModuleType;
            Menu.MenuSeqNo = Menu.MenuSeqNo;
            Menu.IsActive ??= true;
            Menu.CreatedOn = DateTime.Now;
            Menu.CreatedBy = Convert.ToInt32(HttpContext.Session.GetString("Id"));
            repository.Add(Menu);
            repository.UnitOfWork.SaveChanges();

            return Ok(new { message = "Menu item added successfully.", id = Menu.Id });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to add menu item.", ex);
            return StatusCode(500, new { message = "Unable to add menu item." });
        }
    }

    [HttpPut("UpdateMenuMaster/{id:int}")]
    public IActionResult UpdateMenu(int id, [FromBody] MenuManagementMaster? menu)
    {
        if (menu is null)
        {
            return BadRequest(new { message = "Menu is required." });
        }

        if (string.IsNullOrWhiteSpace(menu.MenuName))
        {
            return BadRequest(new { message = "Menu Name is required." });
        }

        try
        {
            var existingMenu = repository.GetQuery<MenuManagementMaster>()
                .FirstOrDefault(x => x.Id == id);

            if (existingMenu is null)
            {
                return NotFound(new { message = "Menu item not found." });
            }

            if (menu.MenuSeqNo.HasValue)
            {
                var duplicateSequenceExists = repository.GetQuery<MenuManagementMaster>()
                    .AsNoTracking()
                    .Any(x => x.MenuSeqNo == menu.MenuSeqNo && x.ParentId == menu.ParentId && x.Id != id);

                if (duplicateSequenceExists)
                {
                    return BadRequest(new { message = "Sequence No already exists. Please enter a unique Sequence No." });
                }
            }

            existingMenu.ParentId = menu.ParentId;
            existingMenu.MenuName = NormalizeString(menu.MenuName);
            existingMenu.MenuUrl = NormalizeString(menu.MenuUrl);
            existingMenu.MenuSeqNo = menu.MenuSeqNo;
            existingMenu.MenuModuleType = menu.MenuModuleType;
            existingMenu.MenuColumnType = menu.MenuColumnType;
            existingMenu.GlobalMenuName = NormalizeString(menu.GlobalMenuName);
            existingMenu.MenuIconStyle = NormalizeString(menu.MenuIconStyle);
            existingMenu.IsActive = menu.IsActive ?? true;
            existingMenu.CreatedBy = existingMenu.CreatedBy;
            existingMenu.CreatedOn = existingMenu.CreatedOn;
            existingMenu.ModifiedOn = DateTime.Now;
            existingMenu.ModifiedBy = Convert.ToInt32(HttpContext.Session.GetString("Id"));

            repository.Update(existingMenu);
            repository.UnitOfWork.SaveChanges();

            return Ok(new { message = "Menu item updated successfully.", id = existingMenu.Id });
        }
        catch (Exception ex)
        {
            Log.Error("Unable to update menu item.", ex);
            return StatusCode(500, new { message = "Unable to update menu item." });
        }
    }

    [HttpPut("Editrow/{id:int}")]
    public async Task<IActionResult> GetRowById(int id)
    {
        try
        {
            var menu = await repository.GetQuery<MenuManagementMaster>().AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);

            if (menu == null)
                return NotFound(new { message = "Menu item not found." });

            MenuManagementMaster? parent = null;
            MenuManagementMaster? main = null;

            if (menu.ParentId.HasValue)
            {
                parent = await repository.GetQuery<MenuManagementMaster>().AsNoTracking().FirstOrDefaultAsync(x => x.Id == menu.ParentId.Value);

                if (parent?.ParentId != null)
                {
                    main = await repository.GetQuery<MenuManagementMaster>().AsNoTracking().FirstOrDefaultAsync(x => x.Id == parent.ParentId.Value);
                }
            }

            var result = new
            {
                id = menu.Id,
                menuname = menu.MenuName,
                parentname = main?.MenuName ?? parent?.MenuName,
                subparentname = main != null ? parent?.MenuName : null,
                sno = menu.MenuSeqNo,
                moduletype = menu.MenuModuleType,
                columnno = menu.MenuColumnType,
                url = menu.MenuUrl,
                isactive = menu.IsActive,
                parentid = menu.ParentId,
                mainmenuid = main?.Id ?? parent?.Id ?? menu.Id,
                submenuid = main != null ? parent?.Id : null,
                globalmenuname = menu.GlobalMenuName,
                menuiconstyle = menu.MenuIconStyle
            };

            return Ok(result);
        }
        catch (Exception ex)
        {
            Log.Error("Unable to retrieve menu item for edit.", ex);
            return StatusCode(500, new { message = "Unable to retrieve menu item for edit." });
        }
    }

    private static string? NormalizeString(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }
}
