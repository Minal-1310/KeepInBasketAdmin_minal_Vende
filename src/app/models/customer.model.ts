interface Address {
  address_id: number;
  full_name?: string;
  mobile_number?: string;
  zipcode?: string;
  city?: string;
  state?: string;
  country?: string;
  address?: string;
}

interface CustomerDetails {
  id: number;
  addresses: Address[];
}
