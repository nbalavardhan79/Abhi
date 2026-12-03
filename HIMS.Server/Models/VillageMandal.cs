namespace HIMS.Server.Models
{
    public class VillageMandal
    {
        public int Id { get; set; }
        public string? Vilcode { get; set; }
        public string? Vilname { get; set; }
        public string? ManName { get; set; }
        public string? DisName { get; set; }
        public string? StateName { get; set; }
        public string? CountryName { get; set; }
        public int Pincode { get; set; }
        public int CreatedBy { get; set; }
        public DateTime CreatedOn { get; set; }
        public int ModifiedBy { get; set; }
        public DateTime ModifiedOn { get; set; }
    }
}
