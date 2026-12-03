using System.ComponentModel.DataAnnotations;

namespace HIMS.Server.Models;

public class RolePermissionItem
{
    [Range(1, int.MaxValue)]
    public int MenuMasterId { get; set; }

    public int MenuItemRowId { get; set; }

    public bool IsActive { get; set; }
    public bool IsView { get; set; }
    public bool IsAdd { get; set; }
    public bool IsUpdate { get; set; }
    public bool IsDelete { get; set; }
    public bool IsUpload { get; set; }
    public bool UandR { get; set; }
    public bool IsApprove { get; set; }
    public bool HospitalTypeField { get; set; }
    public bool ReceiptView { get; set; }
    public bool DownloadAsPDF { get; set; }
    public bool DownloadAsExcel { get; set; }
    public bool DownloadAsJson { get; set; }
}
