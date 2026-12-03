namespace HIMS.Server.Models;

public class SequenceGeneratorResetHistory
{
    public int Id { get; set; }
    public string? ReceiptType { get; set; }
    public string? ReseedType { get; set; }
    public int PreviousLastSeqNumber { get; set; }
    public DateTime? ResetDate { get; set; }
    public string? ResetReason { get; set; }
    public string? ResetBy { get; set; }
    public DateTime? CreatedOn { get; set; }
}
