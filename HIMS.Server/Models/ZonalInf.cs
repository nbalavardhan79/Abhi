namespace HIMS.Server.Models
{
    public class ZonalInf
    {
        public string? Z_CODE { get; set; }
        public string? Z_NAME { get; set; }
        public string? Z_STATE { get; set; }
        public string? Z_DESC { get; set; }
        public string? Z_PREFIX { get; set; }
        public string? Z_SUPID { get; set; }

        public string? Z_ADD1 { get; set; }
        public string? Z_ADD2 { get; set; }
        public string? Z_ADD3 { get; set; }
        public string? Z_ADD4 { get; set; }

        public decimal? Z_LST_P { get; set; }
        public decimal? Z_CST_P { get; set; }

        public string? Z_TIN { get; set; }
        public string? Z_LST { get; set; }
        public string? Z_CST { get; set; }

        public string? Z_DLNO1 { get; set; }
        public string? Z_DLNO2 { get; set; }

        public string? Z_AUT { get; set; }

        public double? Z_EXDAY { get; set; }
        public double? Z_STMRP { get; set; }

        public string? Z_EXPON { get; set; }
        public string? E_FLAG { get; set; }

        public decimal? REG_FEES { get; set; }
        public int? REG_VALID_DAYS { get; set; }

        public string? Z_WHATSNEW { get; set; }

        public decimal? LAB_LMT { get; set; }
        public decimal? PHA_LMT { get; set; }
        public decimal? HOS_LMT { get; set; }
        public decimal? TOT_LMT { get; set; }
        public decimal? DUE_LMT { get; set; }

        public string? Z_STATUS { get; set; }

        public int id { get; set; }
        public DateTime? createdon { get; set; }

        public byte[]? Logo { get; set; }
    }
}
