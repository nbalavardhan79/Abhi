using HIMS.Server.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Microsoft.VisualBasic;

namespace HIMS.Server.Models.Mappings;

public class SerMastMap : IEntityTypeConfiguration<SerMast>
{
    public void Configure(EntityTypeBuilder<SerMast> builder)
    {
        builder.HasNoKey();
        builder.ToTable("SER_MAST", "dbo");

        builder.Property(x => x.SER_CODE).HasColumnName("SER_CODE");
        builder.Property(x => x.SER_CAT).HasColumnName("SER_CAT");
        builder.Property(x => x.SER_TYPE).HasColumnName("SER_TYPE");
        builder.Property(x => x.SER_DEPT).HasColumnName("SER_DEPT");
        builder.Property(x => x.SER_NAME).HasColumnName("SER_NAME");
        builder.Property(x => x.SerStatus).HasColumnName("SerStatus");
        builder.Property(x => x.RateType).HasColumnName("RateType");
        builder.Property(x => x.SerUnits).HasColumnName("SerUnits");
        builder.Property(x => x.SerDesc).HasColumnName("SerDesc");
        builder.Property(x => x.SRate1).HasColumnName("S_Rate1");
        builder.Property(x => x.SRate2).HasColumnName("S_Rate2");
        builder.Property(x => x.SRate3).HasColumnName("S_Rate3");
        builder.Property(x => x.SRate4).HasColumnName("S_Rate4");
        builder.Property(x => x.SRate5).HasColumnName("S_Rate5");
        builder.Property(x => x.SRate6).HasColumnName("S_Rate6");
        builder.Property(x => x.SRate7).HasColumnName("S_Rate7");
        builder.Property(x => x.SRate8).HasColumnName("S_Rate8");
        builder.Property(x => x.SRate9).HasColumnName("S_Rate9");
        builder.Property(x => x.SRate10).HasColumnName("S_Rate10");
        builder.Property(x => x.SRate11).HasColumnName("S_Rate11");
        builder.Property(x => x.SRate12).HasColumnName("S_Rate12");
        builder.Property(x => x.SRate13).HasColumnName("S_Rate13");
        builder.Property(x => x.SRate14).HasColumnName("S_Rate14");
        builder.Property(x => x.SRate15).HasColumnName("S_Rate15");
        builder.Property(x => x.SRate16).HasColumnName("S_Rate16");
        builder.Property(x => x.SRate17).HasColumnName("S_Rate17");
        builder.Property(x => x.SRate18).HasColumnName("S_Rate18");
        builder.Property(x => x.SRate19).HasColumnName("S_Rate19");
        builder.Property(x => x.SRate20).HasColumnName("S_Rate20");

        builder.Property(x => x.NCode).HasColumnName("N_Code");
        builder.Property(x => x.BCode).HasColumnName("B_Code");
        builder.Property(x => x.CCode).HasColumnName("C_Code");
        builder.Property(x => x.NrCode).HasColumnName("NR_Code");
        builder.Property(x => x.ECode).HasColumnName("E_Code");
        builder.Property(x => x.FloorNo).HasColumnName("FloorNo");
        builder.Property(x => x.SerRateper).HasColumnName("SerRateper");
        builder.Property(x => x.RcAge).HasColumnName("RcAge");
        builder.Property(x => x.RcDays).HasColumnName("RC_DAYS");
        builder.Property(x => x.RcDesg).HasColumnName("RcDesg");
        builder.Property(x => x.RcDob).HasColumnName("RcDob");
        builder.Property(x => x.RcDoj).HasColumnName("RcDoj");
        builder.Property(x => x.RcEmail).HasColumnName("RcEmail");
        builder.Property(x => x.RcMno).HasColumnName("RcMno");
        builder.Property(x => x.RcQlf).HasColumnName("RcQlf");
        builder.Property(x => x.RcRegdno).HasColumnName("RcRegdno");
        builder.Property(x => x.RcSex).HasColumnName("RcSex");
        builder.Property(x => x.RcAddr1).HasColumnName("RcAddr1");
        builder.Property(x => x.RcAddr2).HasColumnName("RcAddr2");
        builder.Property(x => x.RcAddr4).HasColumnName("RcAddr4");
        builder.Property(x => x.RcWww).HasColumnName("RcWww");
        builder.Property(x => x.RcSpecial).HasColumnName("RcSpecial");
        builder.Property(x => x.RefinvestP).HasColumnName("RefinvestP");
        builder.Property(x => x.RcTelph).HasColumnName("RcTelph");
        builder.Property(x => x.RcTimings).HasColumnName("user_ps");
        builder.Property(x => x.RcType).HasColumnName("RcType");
        builder.Property(x => x.RcVisits).HasColumnName("RC_VISITS");
        builder.Property(x => x.CompId).HasColumnName("CompId");
        builder.Property(x => x.GMode).HasColumnName("GMode");
        builder.Property(x => x.UserId).HasColumnName("UserId");
        builder.Property(x => x.TDt).HasColumnName("TDt");
        builder.Property(x => x.SerUnit).HasColumnName("SerUnit");
        builder.Property(x => x.SerAutoip).HasColumnName("SerAutoip");
        builder.Property(x => x.NoUnits).HasColumnName("NoUnits");
        builder.Property(x => x.SerComp).HasColumnName("SerComp");
        builder.Property(x => x.RateEdit).HasColumnName("RateEdit");
        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.DrvId).HasColumnName("DrvId");
        builder.Property(x => x.ExeDate).HasColumnName("ExeDate");
        builder.Property(x => x.ConP).HasColumnName("ConP");
        builder.Property(x => x.ProcP).HasColumnName("ProcP");
        builder.Property(x => x.RefprocP).HasColumnName("RefprocP");
        builder.Property(x => x.InvestP).HasColumnName("InvestP");
        builder.Property(x => x.PhaP).HasColumnName("PhaP");
        builder.Property(x => x.DischP).HasColumnName("DischP");
        builder.Property(x => x.RefdischP).HasColumnName("RefdischP");
        builder.Property(x => x.RefdocP).HasColumnName("RefdocP");
        builder.Property(x => x.RefarsA).HasColumnName("RefarsA");
            
            
            
            
            
            
            
            
            
            
    }
}



