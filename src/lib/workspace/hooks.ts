import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addVersion,
  deleteAsset,
  deleteCollection,
  deleteVersion,
  getAsset,
  listAssets,
  listCollections,
  listVersions,
  putAsset,
  putCollection,
  uid,
} from "./db";
import type { Asset, AssetType, Collection } from "./types";

export const qk = {
  assets: ["assets"] as const,
  asset: (id: string) => ["asset", id] as const,
  collections: ["collections"] as const,
  versions: (id: string) => ["versions", id] as const,
};

export function useAssets() {
  return useQuery({ queryKey: qk.assets, queryFn: listAssets });
}

export function useAsset(id: string | null | undefined) {
  return useQuery({
    queryKey: qk.asset(id ?? ""),
    queryFn: () => (id ? getAsset(id) : Promise.resolve(undefined)),
    enabled: !!id,
  });
}

export function useCollections() {
  return useQuery({ queryKey: qk.collections, queryFn: listCollections });
}

export function useVersions(id: string | null | undefined) {
  return useQuery({
    queryKey: qk.versions(id ?? ""),
    queryFn: () => (id ? listVersions(id) : Promise.resolve([])),
    enabled: !!id,
  });
}

export function useSaveAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (asset: Asset) => {
      await putAsset(asset);
      return asset;
    },
    onSuccess: (asset) => {
      qc.invalidateQueries({ queryKey: qk.assets });
      qc.setQueryData(qk.asset(asset.id), asset);
    },
  });
}

export function useSnapshotVersion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (asset: Asset) => {
      await addVersion({
        id: uid(),
        assetId: asset.id,
        content: asset.content,
        title: asset.title,
        createdAt: Date.now(),
      });
      return asset.id;
    },
    onSuccess: (assetId) => {
      qc.invalidateQueries({ queryKey: qk.versions(assetId) });
    },
  });
}

export function useCreateAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      type: AssetType;
      title?: string;
      collectionId?: string | null;
      folder?: string | null;
      content?: string;
    }) => {
      const now = Date.now();
      const asset: Asset = {
        id: uid(),
        type: input.type,
        title: input.title ?? "Untitled",
        content: input.content ?? "",
        tags: [],
        collectionId: input.collectionId ?? null,
        folder: input.folder ?? null,
        createdAt: now,
        updatedAt: now,
      };
      await putAsset(asset);
      return asset;
    },
    onSuccess: (asset) => {
      qc.invalidateQueries({ queryKey: qk.assets });
      qc.setQueryData(qk.asset(asset.id), asset);
    },
  });
}

export function useDuplicateAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (asset: Asset) => {
      const now = Date.now();
      const copy: Asset = {
        ...asset,
        id: uid(),
        title: `${asset.title} (copy)`,
        createdAt: now,
        updatedAt: now,
      };
      await putAsset(copy);
      return copy;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.assets }),
  });
}

export function useDeleteAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAsset(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.assets }),
  });
}

export function useCreateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const c: Collection = { id: uid(), name, createdAt: Date.now() };
      await putCollection(c);
      return c;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.collections }),
  });
}

export function useDeleteCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCollection(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.collections });
      qc.invalidateQueries({ queryKey: qk.assets });
    },
  });
}

export function useUpdateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (collection: Collection) => putCollection(collection),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.collections }),
  });
}

export function useDeleteVersion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; assetId: string }) => deleteVersion(id),
    onSuccess: (_data, { assetId }) => qc.invalidateQueries({ queryKey: qk.versions(assetId) }),
  });
}
