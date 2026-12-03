namespace HIMS.Server.Models
{
    public partial class OPRegistration
    {
        public int Id { get; set; }
        public string? UMRNO { get; set; }
        public string? Prefix { get; set; }
        public string? PatientName { get; set; }
        public int? Age { get; set; }
        public int? Year { get; set; }
        public int? Month { get; set; }
        public int? Day { get; set; }
        public string? Gender { get; set; }
        public DateTime? DateOfbirth { get; set; }
        public string? PhoneNo { get; set; }
        public string? EmergencyPhoneNo { get; set; }
        public decimal? RegistrationFee { get; set; }
        public string? Area { get; set; }
        public string? AadharNo { get; set; }
        public string? Religion { get; set; }
        public string? Email { get; set; }
        public string? Occupation { get; set; }
        public string? Education { get; set; }
        public string? BloodGroup { get; set; }
        public string? MaritalStatus { get; set; }
        public string? Staff { get; set; }
        public string? Company { get; set; }
        public string? RefBy { get; set; }
        public string? Village { get; set; }
        public string? Mandal { get; set; }
        public string? District { get; set; }
        public string? State { get; set; }
    }
}
