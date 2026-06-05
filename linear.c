#include<stdio.h>
#include<stdbool.h>

int main(){
    int a,b;
    printf("enter the number of integers you want to enter  : ");
    scanf("%d",&a);
    printf("Enter all the elements with spaces : ");
    int arr[a];
    for(int i=0 ; i<a ; i++){
        scanf("%d",&arr[i]);
    }
    printf("Enter element to search as a linear search : ");
    scanf("%d",&b);
    bool chec = false;
    for (int i=0 ; i<a ; i++){
        if(arr[i]==b){
            chec = true;
            printf("%d is found at index %d\n",b,i);
            break;
        }
    }
    if (chec == false){
        printf("element not found !");
    }
    return 0;
}