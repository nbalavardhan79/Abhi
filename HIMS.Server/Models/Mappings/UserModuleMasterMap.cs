using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class UserModuleMasterMap : IEntityTypeConfiguration<UserModuleMaster>
{
    public void Configure(EntityTypeBuilder<UserModuleMaster> builder)
    {
        builder.HasNoKey();
        builder.ToTable("UserModuleMaster", "dbo");

        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.Code).HasColumnName("Code");
        builder.Property(x => x.ModuleName).HasColumnName("ModuleName");
        builder.Property(x => x.IsActive).HasColumnName("IsActive");
        builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn");
        builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
        builder.Property(x => x.ModifiedOn).HasColumnName("ModifiedOn");
    }
}



