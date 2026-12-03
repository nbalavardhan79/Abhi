namespace HIMS.Server.Models
{
    public class FeeRept
    {
        public int Id { get; set; }

        public string? REPT_NO { get; set; }
        public DateTime? REPT_DT { get; set; }
        public string? TRN_TYPE { get; set; }
        public string? REPT_TYPE { get; set; }

        public string? PAT_CRF { get; set; }
        public string? COMP_REF { get; set; }
        public string? UMR_NO { get; set; }

        public string? PKG_INCEXC { get; set; }
        public string? PAT_CAT { get; set; }
        public string? PAT_TYPE { get; set; }
        public string? PAT_NO { get; set; }

        public string? PAT_NAME { get; set; }
        public string? PAT_SEX { get; set; }
        public string? PAT_AGE { get; set; }
        public string? PAT_DMY { get; set; }

        public string? FEE_FOR { get; set; }
        public string? CON_CODE { get; set; }
        public string? PAT_DEPT { get; set; }
        public string? REF_DOC { get; set; }

        public string? AC_CODE { get; set; }
        public string? AG_CODE { get; set; }
        public string? SG_CODE { get; set; }

        public string? SER_CODE { get; set; }
        public string? SER_NAME { get; set; }

        public string? SDB_CODE { get; set; }
        public string? SDB_NAME { get; set; }

        public decimal? APR_AMT { get; set; }
        public decimal? BILL_AMT { get; set; }
        public decimal? REPT_AMT { get; set; }
        public decimal? CON_P { get; set; }
        public decimal? CON_A { get; set; }

        public decimal? TOT_AMT { get; set; }
        public decimal? RECD_AMT { get; set; }
        public decimal? DUE_AMT { get; set; }

        public decimal? COPAY_P { get; set; }
        public decimal? COPAY_A { get; set; }
        public decimal? EXC_AMT { get; set; }

        public string? AUT_BY { get; set; }
        public string? TO_WHOM { get; set; }

        public string? REF_NO { get; set; }
        public DateTime? REF_DT { get; set; }

        public string? NAR_REM { get; set; }
        public string? CAT_CODE { get; set; }
        public string? SER_RATE { get; set; }

        public string? DUE_REPT { get; set; }
        public string? FREE_YN { get; set; }

        public string? CARD_HOLDER { get; set; }
        public string? BANK_NAME { get; set; }
        public string? PAY_MODE { get; set; }

        public string? CHQ_NO { get; set; }
        public DateTime? CHQ_DT { get; set; }

        public string? REGD_NO { get; set; }
        public string? L_CODE { get; set; }
        public string? REPT_SCH { get; set; }

        public int? FR_DAY { get; set; }
        public int? FR_MON { get; set; }
        public int? FR_YEAR { get; set; }

        public string? HOS_ID { get; set; }
        public string? G_MODE { get; set; }
        public string? USER_GS { get; set; }
        public string? USER_ID { get; set; }

        public string? T_TIME { get; set; }
        public string? T_DT { get; set; }

        public decimal? RECD_CARD { get; set; }
        public decimal? RECD_CASH { get; set; }

        public string? UPI { get; set; }
        public string? DUE_DIS { get; set; }

        public decimal? WALLET_AMT { get; set; }
        public string? WALLET_YN { get; set; }

        public string? PRO_CODE { get; set; }
        public string? IOP { get; set; }
        public string? DRV_ID { get; set; }

        public string? GROUP_BY { get; set; }
        public string? REPT_CAT { get; set; }
        public string? OP_ON { get; set; }

        public DateTime? EXE_DATE { get; set; }
        public DateTime? createdon { get; set; }

        public string? DISC_APR_STATUS { get; set; }
    }
}
