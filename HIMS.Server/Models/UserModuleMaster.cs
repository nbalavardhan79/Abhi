using System;
using System.Collections.Generic;

namespace HIMS.Server.Models;

public partial class UserModuleMaster
{
    public int Id { get; set; }

    public string? Code { get; set; }

    public string? ModuleName { get; set; }

    public bool? IsActive { get; set; }

    public int? CreatedBy { get; set; }

    public DateTime? CreatedOn { get; set; }

    public int? ModifiedBy { get; set; }

    public DateTime? ModifiedOn { get; set; }
}
