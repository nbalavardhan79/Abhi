namespace HIMS.Server.Models;

public partial class MenuManagementMaster
{
    public int Id { get; set; }
    public int? ParentId { get; set; }
    public string? MenuIconStyle { get; set; }
    public string? MenuName { get; set; }
    public string? GlobalMenuName { get; set; }
    public int? MenuSeqNo { get; set; }
    public string? MenuUrl { get; set; }
    public int? MenuModuleType { get; set; }
    public int? MenuColumnType { get; set; }
    public bool? IsActive { get; set; }
    public int? CreatedBy { get; set; }
    public DateTime? CreatedOn { get; set; }
    public int? ModifiedBy { get; set; }
    public DateTime? ModifiedOn { get; set; }
}
