namespace HIMS.Server.Models
{
    public class OPConsultation
    {
        public string? Consultant { get; set; }
        public string? Department { get; set; }
        public string? Company { get; set; }
        public string? PatientSource { get; set; }
        public string? Diagnosis { get; set; }
        public string? ProName { get; set; }
        public string? Remark { get; set; }
        public string? OPtype { get; set; }
        public string? TokenNo { get; set; }
        public string? Shift { get; set; }
        public string? BillType { get; set; }
        public string? PatientCategory { get; set; }
        public string? IPNo { get; set; }
        public string? Referral { get; set; }
        public string? ReferralType { get; set; }
        public int? OPNumber { get; set; }
        public DateTime? OpDate { get; set; }
        public DateTime? OpValidDate { get; set; }
        public string? GuardianName { get; set; }
        public string? AuthorizedBy { get; set; }
        public decimal? DiscountAmount { get; set; }
        public int? DiscountPercentage { get; set; }
        public decimal? TotalDiscountAmount { get; set; }
        public decimal? GrossAmount { get; set; }
        public decimal? NetAmount { get; set; } = 0;
        public OPRegistration? OPRegistration { get; set; }
    }
}
