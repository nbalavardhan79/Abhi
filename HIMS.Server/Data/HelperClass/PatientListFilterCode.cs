namespace HIMS.Server.Data.HelperClass
{
    public class PatientListFilterCode
    {
        public static string? NormalizeFilterParam(string? values)
        {
            if (string.IsNullOrWhiteSpace(values) || string.Equals(values, "All", StringComparison.OrdinalIgnoreCase))
            {
                return null;
            }

            return values.ToLower();
        }
    }
}
