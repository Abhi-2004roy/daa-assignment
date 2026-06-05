#include<stdio.h>
#include<stdbool.h>
void main(){
    int a,b;
    printf("Enter how many elements you want : ");
    scanf("%d",&a);
    printf("Enter a ascending sorted array  : ");
    int arr[a];
    for(int i=0 ; i<a ;i++){
        scanf("%d",&arr[i]);
    }
    printf("which element you want to search for  : ");
    scanf("%d",&b);
    int beg = 0 ;
    int end = a-1 ;
    int mid = (beg + end)/2;
    bool flag = false ;
    while (beg <= end ){
        if(b < arr[mid]){
            end = mid - 1;
            mid = (beg + end)/2;
        }
        else if (b > arr[mid]){
            beg = mid + 1;
            mid = (beg + end)/2;
        }
        else if( b == arr[mid]){
            printf("element %d found ",b);
            flag = true;
            break;
        }
    }
    if(flag == false){
        printf("element not found ! ");
    }
    
}