namespace HIMS.Server.Models;


public partial class GlobalSearchParams
{
    public DateTime startDate { get; set; }
    public DateTime endDate { get; set; }
    public string DefaultSearchvalue { get; set; } = "All";
}
    public partial class PatientSearch
{
    public DateTime startDate { get; set; }
    public DateTime endDate { get; set; }
    public string? GenderName { get; set; }
    
}

public partial class PatientSearchResult
{
    public string? patientName { get; set; }
    public string? umrNo { get; set; }
    public string? age { get; set; }
    public string? sex { get; set; }
    public string? registrationDate { get; set; }
    public string? phoneNo { get; set; }
    public string? referalName { get; set; }
    public string? regFee { get; set; }
    public string? payMode { get; set; }
    public string? transNo { get; set; }
    public string? area { get; set; }
    public string? bloodGroup { get; set; }
    public string? userName { get; set; }
    public string? time { get; set; }

}
