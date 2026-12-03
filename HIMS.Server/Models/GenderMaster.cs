namespace HIMS.Server.Models;

public partial class GenderMaster
{
    public int Id { get; set; }
    public string? GenderShortName { get; set; }
    public string? GenderName { get; set; }
    public string? GenderType { get; set; }
    public bool? IsActive { get; set; }
    public int? CreatedBy { get; set; }
    public DateTime? CreatedOn { get; set; }
    public int? ModifiedBy { get; set; }
    public DateTime? ModifiedOn { get; set; }
}
