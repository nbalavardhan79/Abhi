namespace HIMS.Server.Models;

public partial class PatCat
{
    public string? PCCODE { get; set; }
    public string? PCNAME { get; set; }
    public decimal? DISCP { get; set; }
    public string? CONPER { get; set; }
    public string? SERRATE { get; set; }
    public string? PCTELPH { get; set; }
    public string? USERID { get; set; }
    public string? TTIME { get; set; }
    public DateTime? TDT { get; set; }
    public int Id { get; set; }
    public DateTime? createdon { get; set; }
}

