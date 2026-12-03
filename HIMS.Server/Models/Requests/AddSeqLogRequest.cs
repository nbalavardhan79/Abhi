namespace HIMS.Server.Models.Requests;

public class AddSeqLogRequest
{
    public string? Reason { get; set; }
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
    public int SeqRecId { get; set; }
}
