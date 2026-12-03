using System.ComponentModel.DataAnnotations;

namespace HIMS.Server.Models;

public class SaveRolePermissions
{
    [Range(1, int.MaxValue)]
    public int UserId { get; set; }

    public int? LoggedInUserId { get; set; }

    public List<RolePermissionItem> Permissions { get; set; } = [];
}
