namespace HIMS.Server.Models.Requests;

public class SaveOpRequest
{
    public string? Mode { get; set; }
    public bool IsRegistration { get; set; }
    public bool IsConsultation { get; set; }

    public string? UMR_NO { get; set; }
    public string? OP_NO { get; set; }
    public string? REVIEW_OP_NO { get; set; }

    // ================= REGISTRATION =================
    public string? PR_PREFIX { get; set; }
    public string? PR_NAME { get; set; }
    public string? PR_SEX { get; set; }
    public int? PR_AGE { get; set; }
    public string? PR_DMY { get; set; }
    public DateTime? PR_DOB { get; set; }
    public string? PR_TELPH { get; set; }
    public string? PR_TELPH2 { get; set; }
    public string? PR_RELIGION { get; set; }
    public string? PR_OCC { get; set; }
    public string? PR_QLFY { get; set; }
    public string? BLD_GRP { get; set; }
    public string? PR_MARITAL { get; set; }
    public string? PR_EMAIL { get; set; }
    public string? AADHAR_NO { get; set; }
    public string? PR_SOURCE { get; set; }
    public string? PR_AREA { get; set; }
    public string? PR_ADD1 { get; set; }
    public string? PR_ADD2 { get; set; }
    public string? PR_ADD3 { get; set; }
    public string? PR_ADD4 { get; set; }
    public string? PR_CITY { get; set; }
    public string? COMP_REF { get; set; }
    public string? OP_COMPREF { get; set; }
    public string? OP_SERCAT { get; set; }
    public int? AGE_YEARS { get; set; }
    public int? AGE_MONTHS { get; set; }
    public int? AGE_DAYS { get; set; }
    public decimal? PR_FEE { get; set; }
    public string? STAFF_YN { get; set; }
    public string? PR_REFERAL { get; set; }

    // ================= CONSULTATION =================
    public string? OP_CONDOC { get; set; }
    public string? OP_DEPT { get; set; }
    public DateTime? OP_DT { get; set; }
    public DateTime? VAL_DT { get; set; }
    public int? TOKEN_NO { get; set; }
    public decimal? OP_FEE { get; set; }
    public string? SER_RATE { get; set; }
    public string? OP_PATCAT { get; set; }
    public string? OP_NOTE { get; set; }
    public string? OP_AREA { get; set; }
    public string? PRO_CODE { get; set; }
    public string? OP_TYPE { get; set; }
    public string? DIAGNOSIS { get; set; }
    public string? PRO_NAME { get; set; }
    public string? REMARKS { get; set; }
    public string? REFERRAL { get; set; }
    public string? REF_TYPE { get; set; }
    public string? IP_NO { get; set; }
    public string? AUTHORIZED_BY { get; set; }
    public string? G_MODE { get; set; }
    public decimal? DOC_FEE { get; set; }
    public decimal? HOS_FEE { get; set; }
    public string? OP_STATUS { get; set; }
    public string? SHIFT { get; set; }
    // ================= PAYMENT =================
    public string? BILL_TYPE { get; set; }
    public string? PAY_MODE { get; set; }
    public string? BANK_NAME { get; set; }
    public string? CHQ_NO { get; set; }
    public string? CARD_TRANSACTION_NO { get; set; }
    public string? UPI_TRANSACTION_NO { get; set; }
    public DateTime? CHQ_DT { get; set; }
    public decimal? RECD_CASH { get; set; }
    public decimal? RECD_CARD { get; set; }
    public decimal? OP_UPI { get; set; }
    public string? REG_BILL_TYPE { get; set; }
    public string? REG_PAY_MODE { get; set; }
    public string? REG_BANK_NAME { get; set; }
    public string? REG_CHQ_NO { get; set; }
    public string? REG_CARD_TRANSACTION_NO { get; set; }
    public string? REG_UPI_TRANSACTION_NO { get; set; }
    public decimal? REG_RECD_CASH { get; set; }
    public decimal? REG_RECD_CARD { get; set; }
    public decimal? REG_UPI { get; set; }
    public decimal? GROSS_AMOUNT { get; set; }
    public decimal? DISCOUNT_PERCENT { get; set; }
    public decimal? DISCOUNT_AMOUNT { get; set; }
    public decimal? NET_AMOUNT { get; set; }

    // ================= VITALS =================
    public decimal? PULSE { get; set; }
    public string? BP { get; set; }
    public decimal? RESP_RATE { get; set; }
    public decimal? SPO2 { get; set; }
    public decimal? TEMPERATURE { get; set; }
    public decimal? WEIGHT { get; set; }
    public decimal? HEIGHT { get; set; }
    public decimal? BMI { get; set; }
    public decimal? GRBS { get; set; }

    // ================= GUARDIAN =================
    public string? GUARDIAN_NAME { get; set; }
    public string? GUARDIAN_RELATION { get; set; }
    public int? GUARDIAN_AGE { get; set; }
    public string? GUARDIAN_AGE_UNIT { get; set; }
    public string? GUARDIAN_GENDER { get; set; }
    public string? GUARDIAN_PHONE { get; set; }
    public string? GUARDIAN_ADDRESS { get; set; }
    public string? GUARDIAN_AADHAR { get; set; }
    public string? GUARDIAN_EDUCATION { get; set; }
    public string? GUARDIAN_OCCUPATION { get; set; }

    // ================= SYSTEM =================
    public string? COMP_ID { get; set; }
    public string? USER_ID { get; set; }
    public string? USER_GS { get; set; }
}
