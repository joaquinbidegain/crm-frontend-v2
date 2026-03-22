import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { vehicleSaleApi, type VehicleSaleRequest } from "../api/vehicleSaleApi"

export function useVehicleSale(vehicleId: number, enabled = true) {
  return useQuery({
    queryKey: ["vehicles", vehicleId, "sale"],
    queryFn: () => vehicleSaleApi.getByVehicle(vehicleId),
    enabled,
    retry: false, // 404 = no sale yet, don't retry
  })
}

export function useRegisterSale(vehicleId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: VehicleSaleRequest) => vehicleSaleApi.register(vehicleId, req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicles", vehicleId] })
      qc.invalidateQueries({ queryKey: ["vehicles", vehicleId, "sale"] })
    },
  })
}

export function useDownloadSalePdf(vehicleId: number) {
  return useMutation({
    mutationFn: (saleNumber: string) => vehicleSaleApi.downloadPdf(vehicleId, saleNumber),
  })
}

export function useBusinessConfig() {
  return useQuery({
    queryKey: ["business-config"],
    queryFn: vehicleSaleApi.getBusinessConfig,
  })
}

export function useSaveBusinessConfig() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: vehicleSaleApi.saveBusinessConfig,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["business-config"] }),
  })
}
