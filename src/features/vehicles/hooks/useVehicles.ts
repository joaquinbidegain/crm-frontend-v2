import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { vehicleApi } from "../api/vehicleApi"
import type { VehicleFilters } from "../api/vehicleApi"
import type { VehicleRequest, VehicleReservationRequest, VehicleStatus } from "@/types/vehicle"

export const vehicleKeys = {
  all: ["vehicles"] as const,
  list: (f?: VehicleFilters) => [...vehicleKeys.all, "list", f] as const,
  detail: (id: number) => [...vehicleKeys.all, id] as const,
  makes: () => [...vehicleKeys.all, "makes"] as const,
  models: (make: string) => [...vehicleKeys.all, "models", make] as const,
  reservations: (vehicleId: number) => [...vehicleKeys.all, vehicleId, "reservations"] as const,
  reservationsByContact: (contactId: number) =>
    [...vehicleKeys.all, "reservations", "contact", contactId] as const,
  publications: (vehicleId: number) => [...vehicleKeys.all, vehicleId, "publications"] as const,
  images: (vehicleId: number) => [...vehicleKeys.all, vehicleId, "images"] as const,
}

export function useVehicles(filters?: VehicleFilters) {
  return useQuery({
    queryKey: vehicleKeys.list(filters),
    queryFn: () => vehicleApi.getAll(filters),
  })
}

export function useVehicle(id: number) {
  return useQuery({
    queryKey: vehicleKeys.detail(id),
    queryFn: () => vehicleApi.getById(id),
    enabled: !!id && !isNaN(id),
  })
}

export function useVehicleMakes() {
  return useQuery({
    queryKey: vehicleKeys.makes(),
    queryFn: () => vehicleApi.getMakes(),
  })
}

export function useVehicleModels(make: string) {
  return useQuery({
    queryKey: vehicleKeys.models(make),
    queryFn: () => vehicleApi.getModelsByMake(make),
    enabled: !!make,
  })
}

export function useCreateVehicle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: VehicleRequest) => vehicleApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: vehicleKeys.all }),
  })
}

export function useUpdateVehicle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: VehicleRequest }) =>
      vehicleApi.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: vehicleKeys.detail(id) })
      qc.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}

export function useDeleteVehicle() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => vehicleApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: vehicleKeys.all }),
  })
}

export function useChangeVehicleStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: VehicleStatus }) =>
      vehicleApi.changeStatus(id, status),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: vehicleKeys.detail(id) })
      qc.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}

export function useVehicleReservations(vehicleId: number) {
  return useQuery({
    queryKey: vehicleKeys.reservations(vehicleId),
    queryFn: () => vehicleApi.getReservationsByVehicle(vehicleId),
    enabled: !!vehicleId,
  })
}

export function useCreateReservation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: VehicleReservationRequest) => vehicleApi.createReservation(data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: vehicleKeys.reservations(res.vehicleId) })
      qc.invalidateQueries({ queryKey: vehicleKeys.detail(res.vehicleId) })
      qc.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}

export function useCancelReservation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ reservationId, vehicleId }: { reservationId: number; vehicleId: number }) =>
      vehicleApi.cancelReservation(reservationId),
    onSuccess: (_, { vehicleId }) => {
      qc.invalidateQueries({ queryKey: vehicleKeys.reservations(vehicleId) })
      qc.invalidateQueries({ queryKey: vehicleKeys.detail(vehicleId) })
      qc.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}

export function useVehicleImages(vehicleId: number) {
  return useQuery({
    queryKey: vehicleKeys.images(vehicleId),
    queryFn: () => vehicleApi.getImages(vehicleId),
    enabled: !!vehicleId,
  })
}

const invalidateVehicle = (qc: ReturnType<typeof useQueryClient>, vehicleId: number) => {
  qc.invalidateQueries({ queryKey: vehicleKeys.images(vehicleId) })
  qc.invalidateQueries({ queryKey: vehicleKeys.detail(vehicleId) })
  qc.invalidateQueries({ queryKey: vehicleKeys.all }) // invalida todos los listados sin importar filtros
}

export function useUploadVehicleImage(vehicleId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => vehicleApi.uploadImage(vehicleId, file),
    onSuccess: () => invalidateVehicle(qc, vehicleId),
  })
}

export function useDeleteVehicleImage(vehicleId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (imageId: number) => vehicleApi.deleteImage(vehicleId, imageId),
    onSuccess: () => invalidateVehicle(qc, vehicleId),
  })
}

export function useSetPrimaryImage(vehicleId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (imageId: number) => vehicleApi.setPrimaryImage(vehicleId, imageId),
    onSuccess: () => invalidateVehicle(qc, vehicleId),
  })
}

export function useVehiclePublications(vehicleId: number) {
  return useQuery({
    queryKey: vehicleKeys.publications(vehicleId),
    queryFn: () => vehicleApi.getPublications(vehicleId),
    enabled: !!vehicleId,
  })
}

export function useDeletePublication(vehicleId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (publicationId: number) =>
      vehicleApi.deletePublication(vehicleId, publicationId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: vehicleKeys.publications(vehicleId) })
      qc.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}

export function useSavePublication(vehicleId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { channel: string; postId?: string; postUrl?: string }) =>
      vehicleApi.savePublication(vehicleId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: vehicleKeys.publications(vehicleId) })
      qc.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}

export function useReservationsByContact(contactId: number, page = 0) {
  return useQuery({
    queryKey: vehicleKeys.reservationsByContact(contactId),
    queryFn: () => vehicleApi.getReservationsByContact(contactId, page),
    enabled: !!contactId,
  })
}
