#include<stdio.h>
#include<stdbool.h>
int swap(int* a , int * b){
    int temp = *a;
    *a = *b;
    *b = temp;
}
int main(){
    int a;
    printf("enter the length of array : ");
    scanf("%d",&a);
    int arr[a];
    for(int i=0 ; i<a ; i++){
        scanf("%d",&arr[i]);
    }
    // bool flag = true;
    // for(int i=0 ; i<a ; i++){
    //     if(arr[i]>arr[i+1]){
    //         flag = false;
    //     }
    // }
    // if(flag == true){
    //     printf("array already sorted");
    //     return 0;
    // }                             --------------------for O(N)
    for(int i=0 ; i<a ; i++){
        int min = i;
        for(int j=i+1; j<a ; j++){
            if(arr[min]>arr[j]){
                min = j;
            }
        }
        swap(&arr[i],&arr[min]);
    }
    printf("the sorted array is : ");
    for(int i=0 ; i<a ; i++){
        printf("%d ",arr[i]);
    }
    return 0;
}
// 40 45 20 15 60