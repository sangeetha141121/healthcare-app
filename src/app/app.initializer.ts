import { inject } from '@angular/core';

import { ApiDataService } from './core/api/services/api-data.service';

export function initializeApiData(): () => Promise<void> {
  const apiData = inject(ApiDataService);
  return () => apiData.loadAll();
}
