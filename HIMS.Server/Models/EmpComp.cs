namespace HIMS.Server.Models;

public partial class EmpComp
{
    public string? ECCODE { get; set; }
    public string? ECNAME { get; set; }
    public string? SERRATE { get; set; }
    public string? CONPER { get; set; }
    public string? OPCRF { get; set; }
    public string? IPCRF { get; set; }
    public string? ECCAT { get; set; }
    public string? PHNO { get; set; }
    public string? ECSTATUS { get; set; }
    public decimal? ECDISC { get; set; }
    public string? ECADDR1 { get; set; }
    public string? ECADDR2 { get; set; }
    public string? ECADDR3 { get; set; }
    public string? ECCITY { get; set; }
    public string? NARREM { get; set; }
    public string? HOSID { get; set; }
    public string? GMODE { get; set; }
    public string? USERID { get; set; }
    public string? ECTIME { get; set; }
    public DateTime? ECDT { get; set; }
    public string? GSTNO { get; set; }
    public string? LEVELRATE1 { get; set; }
    public string? LEVELRATE2 { get; set; }
    public int? DISCRATE { get; set; }
    public decimal? OPRATE { get; set; }
    public decimal? labdisc { get; set; }
    public decimal? phadisc { get; set; }
    public short? opdays { get; set; }
    public string? PVTGOVT { get; set; }
    public string? PKGSERRATE { get; set; }
    public decimal? CLINSIDEDISC { get; set; }
    public decimal? CLOUTSIDEDISC { get; set; }
    public decimal? RDDISC { get; set; }
    public string? COMPTYPE { get; set; }
    public int Id { get; set; }
    public DateTime? createdon { get; set; }
    public string? DRVID { get; set; }
    public DateTime? EXEDATE { get; set; }
}
