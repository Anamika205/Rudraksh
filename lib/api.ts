const API_BASE_URL = "http://localhost:4000/api/rudraksh";

const handleResponse = async (res: Response) => {
  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    return { success: false };
  }
  return res.json();
};

export const api = {
  getBanners: async (bannertype: string) => {
    const res = await fetch(`${API_BASE_URL}/banner/getall?bannertype=${bannertype}`);
    return res.json();
  },
  getMostOrderedProducts: async () => {
    const res = await fetch(`${API_BASE_URL}/order/most-ordered-product`);
    return res.json();
  },
  getFaqs: async () => {
    const res = await fetch(`${API_BASE_URL}/faq/getall`);
    return res.json();
  },
  subscribeNewsletter: async (email: string) => {
    const res = await fetch(`${API_BASE_URL}/contactform/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    return res.json();
  },
  getCategoryBanners: async (categoryId: string) => {
    const res = await fetch(`${API_BASE_URL}/banner/getall?categoryId=${categoryId}`);
    return res.json();
  },
  getCategories: async () => {
    const res = await fetch(`${API_BASE_URL}/category/getall`);
    return res.json();
  },
  register: async (data: { fullName: string; email: string; password: string; confirmPassword: string }) => {
    const res = await fetch(`${API_BASE_URL}/user/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  login: async (data: { email: string; password: string }) => {
    const res = await fetch(`${API_BASE_URL}/user/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return res.json();
  },
  getProfile: async (token: string) => {
    const res = await fetch(`${API_BASE_URL}/user/get/profile`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    return handleResponse(res);
  },
  updateProfile: async (token: string, data: FormData) => {
    const res = await fetch(`${API_BASE_URL}/user/update/profile`, {
      method: "PUT",
      headers: { "Authorization": `Bearer ${token}` },
      body: data
    });
    return handleResponse(res);
  },
  logout: async (token: string) => {
    const res = await fetch(`${API_BASE_URL}/user/logout`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` }
    });
    return handleResponse(res);
  },
  deleteAccount: async (token: string) => {
    const res = await fetch(`${API_BASE_URL}/user/delete-account`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` }
    });
    return handleResponse(res);
  },
  getProducts: async (params: { minPrice?: number; maxPrice?: number; rating?: number; categoryId?: string; sort?: string }) => {
    const query = new URLSearchParams();
    if (params.categoryId) query.append("categoryId", params.categoryId);
    if (params.minPrice !== undefined) query.append("minPrice", params.minPrice.toString());
    if (params.maxPrice !== undefined) query.append("maxPrice", params.maxPrice.toString());
    if (params.rating !== undefined) query.append("rating", params.rating.toString());
    if (params.sort) query.append("sort", params.sort);
    const res = await fetch(`${API_BASE_URL}/product/get-all?${query.toString()}`);
    return res.json();
  },
  getProductById: async (productId: string) => {
    const res = await fetch(`${API_BASE_URL}/product/${productId}`);
    return res.json();
  },
  addToCart: async (token: string, data: { productId: string; action: string; quantity: number; size: string }) => {
    const res = await fetch(`${API_BASE_URL}/cart/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },
  applyCoupon: async (token: string, couponId: string) => {
    const res = await fetch(`${API_BASE_URL}/cart/apply-coupon`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ couponId })
    });
    return handleResponse(res);
  },
  getCoupons: async (token: string) => {
    const res = await fetch(`${API_BASE_URL}/coupon/get-all`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    return handleResponse(res);
  },
  getCart: async (token: string) => {
    const res = await fetch(`${API_BASE_URL}/cart/get`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    return handleResponse(res);
  },
  removeFromCart: async (token: string, data: { productId: string; size: string }) => {
    const res = await fetch(`${API_BASE_URL}/cart/remove`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },
  checkout: async (token: string, data: { source: string; addressId: string; paymentMethod?: string }) => {
    const res = await fetch(`${API_BASE_URL}/cart/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },
  buyNow: async (token: string, data: { productId: string; quantity: number; size: string | number }) => {
    const res = await fetch(`${API_BASE_URL}/buynow/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },
  placeOrder: async (token: string, data: { source: string; addressId: string; paymentMethod: string }) => {
    const res = await fetch(`${API_BASE_URL}/order/placed`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },
  createRazorpayOrder: async (token: string, payableAmount: number) => {
    const res = await fetch(`${API_BASE_URL}/razorpay/createrazorpayorder`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ payableAmount })
    });
    return handleResponse(res);
  },
  verifyPayment: async (token: string, data: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string; orderId: string }) => {
    const res = await fetch(`${API_BASE_URL}/razorpay/verifyrazorpaypayment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },
  getAddresses: async (token: string) => {
    const res = await fetch(`${API_BASE_URL}/address/get-all`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    return handleResponse(res);
  },
  addAddress: async (token: string, data: { addressLine1: string; addressLine2: string; phone: string; country: string; saveas: string; city: string; state: string; pincode: string }) => {
    const res = await fetch(`${API_BASE_URL}/address/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return handleResponse(res);
  },
  addToWishlist: async (token: string, productId: string, isWishlist: boolean) => {
    const res = await fetch(`${API_BASE_URL}/wishlist/add/${productId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ isWishlist })
    });
    return handleResponse(res);
  },
  getWishlist: async (token: string) => {
    const res = await fetch(`${API_BASE_URL}/wishlist/get-products`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    return handleResponse(res);
  },
  getOrders: async (token: string, orderStatus?: string) => {
    const query = orderStatus ? `?orderStatus=${orderStatus}` : "";
    const res = await fetch(`${API_BASE_URL}/order/get-orders${query}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    return handleResponse(res);
  },
  getBlogs: async () => {
    const res = await fetch(`${API_BASE_URL}/blogs/get-all`);
    return res.json();
  },
  getBlogById: async (blogId: string) => {
    const res = await fetch(`${API_BASE_URL}/blogs/get-details/${blogId}`);
    return res.json();
  },
  addBlogMessage: async (token: string, blogId: string, message: string) => {
    const res = await fetch(`${API_BASE_URL}/blogs/add-message/${blogId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ message })
    });
    return handleResponse(res);
  }
};
