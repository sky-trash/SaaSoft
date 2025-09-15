import { type PiniaPluginContext } from "pinia";

export interface PersistOptions {
  key?: string;
  storage?: Storage;
  paths?: string[];
}

export function piniaPersistPlugin(context: PiniaPluginContext) {
  const { store, options } = context;

  const persistOptions = (options as any).persist;
  if (persistOptions?.enabled) {
    const key = persistOptions.key || store.$id;
    const storage = persistOptions.storage || localStorage;
    const paths = persistOptions.paths || null;

    try {
      const fromStorage = storage.getItem(key);
      if (fromStorage) {
        const parsed = JSON.parse(fromStorage);
        if (paths) {
          paths.forEach((path: string) => {
            const pathParts = path.split(".");
            const value = pathParts.reduce(
              (obj: any, key: string) => obj?.[key],
              parsed
            );
            if (value !== undefined) {
              pathParts.reduce((obj: any, key: string, index: number) => {
                if (index === pathParts.length - 1) {
                  obj[key] = value;
                }
                return obj[key];
              }, store);
            }
          });
        } else {
          store.$patch(parsed);
        }
      }
    } catch (error) {
      console.error(`Error loading state from storage for ${key}:`, error);
    }

    store.$subscribe((_mutation: any, state: any) => {
      try {
        let dataToSave = state;
        if (paths) {
          dataToSave = {};
          paths.forEach((path: string) => {
            const pathParts = path.split(".");
            const value = pathParts.reduce(
              (obj: any, key: string) => obj?.[key],
              state
            );
            if (value !== undefined) {
              pathParts.reduce((obj: any, key: string, index: number) => {
                if (index === pathParts.length - 1) {
                  obj[key] = value;
                }
                return obj[key];
              }, dataToSave);
            }
          });
        }
        storage.setItem(key, JSON.stringify(dataToSave));
      } catch (error) {
        console.error(`Error saving state to storage for ${key}:`, error);
      }
    });
  }
}
