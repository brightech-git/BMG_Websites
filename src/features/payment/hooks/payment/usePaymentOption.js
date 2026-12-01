import { useQuery } from "@tanstack/react-query";
import { paymentOptions} from "../../api/paymentService";

export function usePayments(){
    return useQuery({
        queryKey : ['paymentOptions'],
        queryFn : paymentOptions,
        staleTime: 15_000,
        refetchInterval: 30_000
    })
}