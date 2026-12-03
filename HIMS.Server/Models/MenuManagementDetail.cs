namespace HIMS.Server.Models;

public partial class MenuManagementDetail
{
    public int Id { get; set; }
    public int MenuMasterId { get; set; }
    public int UserId { get; set; }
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
    public int? CreatedBy { get; set; }
    public DateTime? CreatedOn { get; set; }
    public int? ModifiedBy { get; set; }
    public DateTime? ModifiedOn { get; set; }
}
