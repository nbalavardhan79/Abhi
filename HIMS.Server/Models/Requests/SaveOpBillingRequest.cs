namespace HIMS.Server.Models.Requests;

public class SaveOpBillingRequest
{
    public string? LB_NO { get; set; }
    public string? UMR_NO { get; set; }
    public string? OP_NO { get; set; }
    public string? IP_NO { get; set; }
    public string? REPT_TYPE { get; set; }
    public string? BILL_TYPE { get; set; }
    public string? PAY_MODE { get; set; }
    public string? PAT_CAT { get; set; }
    public string? SER_RATE { get; set; }
    public string? COMP_REF { get; set; }
    public string? AUTHORIZED_BY { get; set; }
    public decimal? GROSS_AMOUNT { get; set; }
    public decimal? DISCOUNT_AMOUNT { get; set; }
    public decimal? NET_AMOUNT { get; set; }
    public decimal? RECD_CASH { get; set; }
    public decimal? RECD_CARD { get; set; }
    public decimal? OP_UPI { get; set; }
    public decimal? DUE_AMT { get; set; }
    public decimal? CREDIT_AMT { get; set; }
    public string? BANK_NAME { get; set; }
    public string? UPI_TYPE { get; set; }
    public string? UPI_TRANSACTION_NO { get; set; }
    public string? COMP_ID { get; set; }
    public string? USER_ID { get; set; }
    public string? USER_GS { get; set; }
    public string? G_MODE { get; set; }
    public decimal? DISC_P { get; set; } = 0;
    public string? ward { get; set; }
    public string? PAT_CRF { get; set; }
    public List<SaveOpBillingLineRequest> Lines { get; set; } = new();
}

public class SaveOpBillingLineRequest
{
    public int SNO { get; set; }
    public string? T_CODE { get; set; }
    public string? T_NAME { get; set; }
    public string? SER_CAT { get; set; }
    public string? SER_TYPE { get; set; }
    public decimal? QTY { get; set; }
    public decimal? T_FEE { get; set; }
    public decimal? T_AMT { get; set; }
    public decimal? DISC_P { get; set; }
    public decimal? DISC_A { get; set; }
    public string? reptType { get; set; }


}
