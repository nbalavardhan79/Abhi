using System;
using System.Collections.Generic;

namespace HIMS.Server.Models;

public partial class DeptMast
{
    public string? D_CODE { get; set; }

    public string? D_NAME { get; set; }

    public string? D_ACTIVITY { get; set; }

    public string? HOD { get; set; }

    public string? NO_UNITS { get; set; }

    public string? ROOM_NO { get; set; }

    public decimal? REG_FEE { get; set; }

    public decimal? DOC_FEE { get; set; }

    public decimal? REN_REG { get; set; }

    public decimal? REN_DOC { get; set; }

    public string? COMP_ID { get; set; }

    public string? G_MODE { get; set; }

    public string? USER_ID { get; set; }

    public string? T_TIME { get; set; }

    public DateTime? D_DT { get; set; }

    public string? MCI_YN { get; set; }

    public int? NO_BEDS { get; set; }

    public string? NMC_CODE { get; set; }

    public string? NMC_NAME { get; set; }

    public string? D_TYPE { get; set; }

    public string? MED_SUR { get; set; }

    public int? SEQ_NO { get; set; }

    public string? D_STATUS { get; set; }

    public string? d_name_old { get; set; }

    public string? MON { get; set; }

    public string? TUE { get; set; }

    public string? WED { get; set; }

    public string? THU { get; set; }

    public string? FRI { get; set; }

    public string? SAT { get; set; }

    public string? SUN { get; set; }

    public int id { get; set; }

    public DateTime? createdon { get; set; }

    public string? DRV_ID { get; set; }

    public DateTime? EXE_DATE { get; set; }
}

