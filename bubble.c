#include<stdio.h>
#include<stdbool.h>
int swap(int*b , int*c){
    int temp = *b;
    *b = *c;
    *c = temp;
    return 0;
}
int main(){
    int a;
    printf("enter the length of array you want : ");
    scanf("%d",&a);
    printf("enter your elements  : ");
    int arr[a];
    for (int i=0 ;i<a ; i++){
        scanf("%d",&arr[i]);
    }
    for(int j=0 ; j<a ; j++){
        for(int i=0 ; i<a ; i++){
            if(arr[i]>arr[i+1]){
                swap(&arr[i], &arr[i+1]);
            }
        }
    }
    printf("the sorted array is : ");
    for(int i=0 ;i <a-1 ; i++){
        printf("%d -> ",arr[i]);
    }
    printf("%d",arr[a-1]);
    return 0;
}

/*
lab file - 
aim ofcourse
1. code
2. algo
3. time complexity analysis how it is found etc , and time complexity
4. input output
*/