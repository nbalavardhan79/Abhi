namespace HIMS.Server.Models
{
    public class ReferralMaster
    {

        public string? RD_CODE { get; set; }
        public string? RD_TYPE { get; set; }
        public string? RD_DEPT { get; set; }
        public string? RD_NAME { get; set; }
        public string? RD_STATUS { get; set; }
        public string? RD_REGNO { get; set; }
        public string? RD_DESC { get; set; }

        public string? RD_ADDR1 { get; set; }
        public string? RD_ADDR2 { get; set; }
        public string? RD_ADDR3 { get; set; }
        public string? RD_ADDR4 { get; set; }

        public string? RD_TELPH { get; set; }
        public string? RD_MNO { get; set; }
        public string? RD_EMAIL { get; set; }
        public string? RD_WWW { get; set; }
        public decimal? RD_PCENT { get; set; }
        public int? G_MODE { get; set; }
        public string? USER_ID { get; set; }
        public string? T_TIME { get; set; }
        public DateTime? T_DT { get; set; }
        public decimal? rd_conper { get; set; }
        public decimal? RD_PHA { get; set; }
        public decimal? RD_HOS { get; set; }
        public decimal? RD_CON { get; set; }
        public DateTime? RD_FRDT { get; set; }
        public DateTime? RD_TODT { get; set; }
        public int id { get; set; }
        public DateTime? createdon { get; set; }
        public string? DRV_ID { get; set; }
        public DateTime? EXE_DATE { get; set; }
        public decimal? RD_IPLAB { get; set; }
        public decimal? RD_IPPHA { get; set; }
        public decimal? RD_IPHOS { get; set; }
        public decimal? RD_IPCON { get; set; }
    }
}