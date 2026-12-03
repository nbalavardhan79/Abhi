namespace HIMS.Server.Models
{
    public class Category
    {
        public int Id { get; set; }
        public string? CategoryName { get; set; }
        public string? Description { get; set; }
        public string? CategoryCode { get; set; }
        public string? CategoryType { get; set; }
        public string? CategoryGroup { get; set; }
        public int SeqNo { get; set; }
        public bool IsActive { get; set; }
        public int CreatedBy { get; set; }
        public DateTime CreatedOn { get; set; }
        public int ModifiedBy { get; set; }
        public DateTime ModificedOn { get; set; }

    }
}
