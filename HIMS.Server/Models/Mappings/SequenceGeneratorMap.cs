using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings
{
    public class SequenceGeneratorMap : IEntityTypeConfiguration<SequenceGenerator>
    {
        public void Configure(EntityTypeBuilder<SequenceGenerator> builder)
        {
            builder.ToTable("SequenceGenerator", "dbo"); // change if needed

            builder.HasKey(x => x.Id);
            builder.Property(x => x.Id).HasColumnName("Id");
            builder.Property(x => x.ReceiptType).HasColumnName("ReceiptType");
            builder.Property(x => x.HospitalCode).HasColumnName("HospitalCode");
            builder.Property(x => x.Prefix).HasColumnName("Prefix");
            builder.Property(x => x.DayFormat).HasColumnName("DayFormat");
            builder.Property(x => x.MonthFormat).HasColumnName("MonthFormat");
            builder.Property(x => x.YearFormat).HasColumnName("YearFormat");
            builder.Property(x => x.FinancialFormat).HasColumnName("FinancialFormat");
            builder.Property(x => x.CustomFormat).HasColumnName("CustomFormat");
            builder.Property(x => x.ReseedType).HasColumnName("ReseedType");
            builder.Property(x => x.ReseedBy).HasColumnName("ReseedBy");
            builder.Property(x => x.LastSeqNumber).HasColumnName("LastSeqNumber");
            builder.Property(x => x.FinYearCode).HasColumnName("FinYearCode");
            builder.Property(x => x.LastSeqNoCreatedOn).HasColumnName("LastSeqNoCreatedOn");
            builder.Property(x => x.ResetLastSeqNo).HasColumnName("ResetLastSeqNo");

        }
    }
}
