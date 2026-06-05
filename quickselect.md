# quickselect(a , high , low , k){
    if( low < high ){
        pivot  = partition(a , high , low , k)
        if (pivot == k-1){
            return a[pivot]
        }
        if(pivot >= k){
            quickselect(a , pivot - 1 , low , k)
        }
        else{
            quickselect(a , high , pivot+1 , k)
        }
    }
}
# partition(a , high , low){
    pivt = a[high]
    i = low-1
    for(j=low ; j<high  ; j++){
        if(a[j]<pivt){
            i++;
            swap(a[i] , a[j])
        }
    }
    swap(a[i+1] , pivot)
    return i+1;
}