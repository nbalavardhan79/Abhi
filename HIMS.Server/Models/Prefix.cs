namespace HIMS.Server.Models
{
    public class Prefix
    {
        public int Id { get; set; }
        public string? PrefixName { get; set; }
        public string? GenderMapping { get; set; }
        public bool IsActive { get; set; }
        public int? CreatedBy { get; set; }
        public DateTime? CreatedOn { get; set; }
        public int? ModifiedBy { get; set; }
        public DateTime? ModifiedOn { get; set; }

    }
}
