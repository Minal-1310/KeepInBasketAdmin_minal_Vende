import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
    isLoading = signal(true);

  constructor() { }
    isFilled(value: string){
      let space=!String(value).trim().length;
      if(value== ''|| value== null || value== undefined|| value =='undefined'||value == 'null' || space){
        return false;
      }
      else {
        return true;
      }
    }

    downloadFileFromUrl(url: string, fileName: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
}
  showLoader() {
    this.isLoading.set(true);
  }
 
  hideLoader() {
    this.isLoading.set(false);
  }
 
  setLocalStorage(key: string, value: any): boolean {
    window.localStorage.setItem(key, value);
    
    return true;
  }
  getLocalStorage(key: string): string {
     var value = window.localStorage.getItem(key) || "";
    
    return value;
  }
    async urlToFile(url: string): Promise<File> {
    const response = await fetch(url);
    const blob = await response.blob();
    const fileName = (url).substring((url).lastIndexOf('.') + 1);     

    return new File([blob], fileName, { type: blob.type });
  }
}
