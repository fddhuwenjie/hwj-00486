const BASE_URL = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const userId = localStorage.getItem('userId');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string> || {}),
  };
  if (userId) {
    headers['x-user-id'] = userId;
  }

  const res = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || '请求失败');
  }

  return data.data;
}

export const api = {
  auth: {
    login: (username: string, password: string) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
    register: (username: string, password: string) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),
    me: () => request('/auth/me'),
  },
  recipes: {
    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<any>(`/recipes${qs}`);
    },
    get: (id: number) => request<any>(`/recipes/${id}`),
    create: (data: any) => request('/recipes', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: any) => request(`/recipes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/recipes/${id}`, { method: 'DELETE' }),
    categories: () => request<string[]>('/recipes/categories'),
    tags: () => request<string[]>('/recipes/tags'),
  },
  users: {
    profile: (id: number) => request<any>(`/users/profile/${id}`),
    recipes: (id: number) => request<any[]>(`/users/profile/${id}/recipes`),
    favorites: (id: number) => request<any[]>(`/users/profile/${id}/favorites`),
    follow: (id: number) => request(`/users/follow/${id}`, { method: 'POST' }),
    favorite: (id: number) => request(`/users/favorite/${id}`, { method: 'POST' }),
    createReview: (data: any) => request('/users/reviews', { method: 'POST', body: JSON.stringify(data) }),
    getReviews: (recipeId: number) => request<any[]>(`/users/reviews/${recipeId}`),
  },
  mealPlans: {
    current: () => request('/meal-plans/current'),
    updateItem: (data: any) => request('/meal-plans/item', { method: 'PUT', body: JSON.stringify(data) }),
    shoppingList: (planId: number) => request(`/meal-plans/shopping-list/${planId}`),
    saveShoppingList: (planId: number, items: any[]) =>
      request(`/meal-plans/shopping-list/${planId}/save`, { method: 'POST', body: JSON.stringify({ items }) }),
    savedShoppingList: (planId: number) => request(`/meal-plans/shopping-list/${planId}/saved`),
    exportShoppingList: (planId: number) => request(`/meal-plans/shopping-list/${planId}/export`),
    nutrition: (planId: number) => request(`/meal-plans/nutrition/${planId}`),
    templates: () => request('/meal-plans/templates'),
    saveTemplate: (data: any) => request('/meal-plans/templates', { method: 'POST', body: JSON.stringify(data) }),
    deleteTemplate: (id: number) => request(`/meal-plans/templates/${id}`, { method: 'DELETE' }),
  },
  recommendations: {
    personalized: () => request('/recommendations/personalized'),
    byIngredients: (ingredients: string[]) =>
      request('/recommendations/by-ingredients', { method: 'POST', body: JSON.stringify({ ingredients }) }),
    seasonal: () => request('/recommendations/seasonal'),
    popular: (limit?: number) => request(`/recommendations/popular${limit ? `?limit=${limit}` : ''}`),
  },
  nutrition: {
    ingredients: () => request('/nutrition/ingredients'),
    search: (q: string) => request(`/nutrition/ingredients/search?q=${encodeURIComponent(q)}`),
    calculateRecipe: (data: any) => request('/nutrition/calculate-recipe', { method: 'POST', body: JSON.stringify(data) }),
  },
};
