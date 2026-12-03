namespace HIMS.Server.Models
{
    public class SequenceGenerator
    {
        public int Id { get; set; }
        public string? ReceiptType { get; set; }      
        public string? HospitalCode { get; set; }     
        public string? Prefix { get; set; }           
        public string? DayFormat { get; set; }
        public string? MonthFormat { get; set; }
        public string? YearFormat { get; set; }
        public string? FinancialFormat { get; set; }
        public string? CustomFormat { get; set; }
        public string? ReseedType { get; set; }  
        public int? ReseedBy { get; set; }
        public int? LastSeqNumber { get; set; }
        public int? FinYearCode { get; set; }
        public DateTime? LastSeqNoCreatedOn { get; set; }
        public string? ResetLastSeqNo { get; set; }

    }
}
