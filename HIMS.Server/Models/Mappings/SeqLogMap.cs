using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class SeqLogMap : IEntityTypeConfiguration<SequenceGeneratorResetHistory>
{
    public void Configure(EntityTypeBuilder<SequenceGeneratorResetHistory> builder)
    {
        builder.ToTable("SequenceResetLog", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("Id").ValueGeneratedOnAdd();
        builder.Property(x => x.ReceiptType).HasColumnName("ReceiptType");
        builder.Property(x => x.ReseedType).HasColumnName("ReseedType");
        builder.Property(x => x.PreviousLastSeqNumber).HasColumnName("PreviousLastSeqNumber");
        builder.Property(x => x.ResetDate).HasColumnName("ResetDate");
        builder.Property(x => x.ResetReason).HasColumnName("ResetReason");
        builder.Property(x => x.ResetBy).HasColumnName("ResetBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn");
    }
}
