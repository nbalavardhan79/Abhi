namespace HIMS.Server.Models;

public class FinYear
{
    public int Id { get; set; }
    public int? Code { get; set; }
    public DateTime? Frdt { get; set; }
    public DateTime? Todt { get; set; }
    public DateTime? CreatedOn { get; set; }
}
