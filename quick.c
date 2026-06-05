#include<stdio.h>

void swap(int* a , int* b){
    int temp = *a;
    *a = *b;
    *b = temp;
}
int partition(int arr[] , int low , int high){
    int index = arr[high];
    int i = low-1;
    for(int j =low ; j<high ; j++){
        if(arr[j]<index){
            i++;
            swap(&arr[i] , &arr[j]);
        }
    }
    swap(&arr[i+1],&arr[high]);
    return i+1;
}
void quicksort(int arr[] , int low , int high){
    if(low<high){
        int part = partition(arr,low,high);
        quicksort(arr , low , part-1);
        quicksort(arr , part+1 , high);
    }
}

void main(){
    int a,b;
    printf("enter the length of array you want to enter  :");
    scanf("%d",&a);
    int arr[a];
    for (int i=0 ; i<a ; i++){
        scanf("%d",&arr[i]);
    }
    quicksort(arr , 0 , a-1);
    printf("the sorted array is : ");
    for(int i=0 ; i<a-1 ; i++){
        printf("%d ->",arr[i]);
    }
    printf("%d",arr[a-1]);
}