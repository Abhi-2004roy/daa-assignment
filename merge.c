#include<stdio.h>
void merge (int arr[] , int high , int mid , int low){
    int temp[high+1];
    int left = low;
    int right = mid+1;
    int i=low ;
    while (left <= mid && right <= high){
        if(arr[left]<arr[right]){
            temp[i]=arr[left];
            left++;
            i++;
        }
        else{
            temp[i] = arr[right];
            right++;
            i++;
        }
    }
    while(left<=mid){
        temp[i] = arr[left];
        left++;
        i++;
    }
    while(right<= high){
        temp[i]= arr[right];
        right++;
        i++;
    }

    for(int i= low ; i<=high ; i++){
        arr[i]=temp[i];
    }
}
void mergesort(int arr[] , int low , int high){
        if(low < high){
        int mid = (high +low)/2;
        mergesort(arr , low , mid);
        mergesort(arr , mid+1 , high);
        merge(arr , high , mid , low);
    }
}
void main(){
    int a;
    printf("enter the length of the array you want to enter : ");
    scanf("%d",&a);
    int arr[a];
    printf("enter the array : ");
    for(int i=0 ; i<a ; i++){
        scanf("%d",&arr[i]);
    }
    mergesort(arr , 0 , a-1);
    for(int i=0 ; i<a ; i++){
        printf("%d ",arr[i] );
    }
}