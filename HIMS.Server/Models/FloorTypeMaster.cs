using System;
using System.Collections.Generic;

namespace HIMS.Server.Models;

public partial class FloorTypeMaster
{
    public int Id { get; set; }

    public string? FloorNo { get; set; }

    public string? FloorNoCardinal { get; set; }

    public string? FloorNoOrdinal { get; set; }

    public int? SeqNo { get; set; }

    public bool? IsActive { get; set; }

    public int? CreatedBy { get; set; }

    public DateTime? CreatedOn { get; set; }

    public int? ModifiedBy { get; set; }

    public DateTime? ModifiedOn { get; set; }
}
