using System;

namespace HIMS.Server.Models;

public partial class PatReg
{
    public string? SL_NO { get; set; }
    public string UMR_NO { get; set; } = null!;
    public DateTime? PR_DT { get; set; }
    public DateTime? PR_DOB { get; set; }
    public string? PR_PREFIX { get; set; }
    public string? PR_NAME { get; set; }
    public string? PR_SEX { get; set; }
    public int? PR_AGE { get; set; }
    public string? PR_DMY { get; set; }
    public string? FG_NAME { get; set; }
    public string? BLD_GRP { get; set; }
    public int? PR_DAY { get; set; }
    public int? PR_MON { get; set; }
    public int? PR_YEAR { get; set; }
    public string? PR_ADD1 { get; set; }
    public string? PR_ADD2 { get; set; }
    public string? PR_ADD3 { get; set; }
    public string? PR_ADD4 { get; set; }
    public decimal? PR_FEE { get; set; }
    public decimal? Due_Amount { get; set; }
    public string? Due_Status { get; set; }
    public decimal? RECD_CASH { get; set; }
    public decimal? RECD_CARD { get; set; }
    public decimal? RECD_UPI { get; set; }
    public string? Card_Transaction_No { get; set; }
    public string? UPI_Transaction_No { get; set; }
    public string? CARD_HOLDER { get; set; }
    public string? BANK_NAME { get; set; }
    public string? PAY_MODE { get; set; }
    public string? CHQ_NO { get; set; }
    public string? CHQ_DT { get; set; }
    public string? PR_CITY { get; set; }
    public string? PR_TELPH { get; set; }
    public string? PR_RELIGION { get; set; }
    public string? PR_OCC { get; set; }
    public string? PR_NOTE { get; set; }
    public string? PR_EMAIL { get; set; }
    public string? PR_REFERAL { get; set; }
    public string COMP_ID { get; set; } = null!;
    public string? G_MODE { get; set; }
    public string? USER_ID { get; set; }
    public string? T_TIME { get; set; }
    public string? SMS_YN { get; set; }
    public DateTime? SMS_TIME { get; set; }
    public string? STAFF_YN { get; set; }
    public string? AADHAR_NO { get; set; }
    public string? PR_SOURCE { get; set; }
    public string? PR_OD { get; set; }
    public string? PR_AREA { get; set; }
    public int? DAY_NO { get; set; }
    public string? PR_MARITAL { get; set; }
    public string? PR_QLFY { get; set; }
    public string? COMP_REF { get; set; }
    public DateTime? EXE_DATE { get; set; }
    public string? PR_TELPH2 { get; set; }
    public int? AGE_YEARS { get; set; }
    public int? AGE_MONTHS { get; set; }
    public int? AGE_DAYS { get; set; }
    public int Id { get; set; }
    public DateTime? createdon { get; set; }
    public string? DRV_ID { get; set; }
}
