using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class HospRoomMap : IEntityTypeConfiguration<HospRoom>
{
    public void Configure(EntityTypeBuilder<HospRoom> builder)
    {
        builder.ToTable("HOSP_ROOM", "dbo");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.HR_CODE).HasColumnName("HR_CODE");
        builder.Property(x => x.HR_WARD).HasColumnName("HR_WARD");
        builder.Property(x => x.IP_NO).HasColumnName("IP_NO");
        builder.Property(x => x.ROOM_NO).HasColumnName("ROOM_NO");
        builder.Property(x => x.BED_NO).HasColumnName("BED_NO");
        builder.Property(x => x.FLOOR_NO).HasColumnName("FLOOR_NO");
        builder.Property(x => x.HR_STATUS).HasColumnName("HR_STATUS");
        builder.Property(x => x.ROOM_TYPE).HasColumnName("ROOM_TYPE");
        builder.Property(x => x.BED_STATUS).HasColumnName("BED_STATUS");
    }
}
